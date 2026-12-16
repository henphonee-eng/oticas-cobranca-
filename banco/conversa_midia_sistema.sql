-- Conversas: foto, vídeo e áudio enviados pelo próprio sistema (disparo, avisos, agente) aparecem na conversa.
-- O conector registra a mensagem sem o arquivo; aqui o link público vem da fila de envio (wa_fila.midia).
-- Substitui a versão anterior de wa_registrar.
CREATE OR REPLACE FUNCTION public.wa_registrar(p_token text, p_tel text, p_nome text, p_de_mim boolean, p_texto text, p_tipo text DEFAULT 'texto'::text, p_wa_id text DEFAULT NULL::text, p_origem text DEFAULT NULL::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare o uuid; t text := regexp_replace(coalesce(p_tel,''),'\D','','g'); tp text; mid text;
begin
  o := wa_conector_otica(p_token);
  if o is null then return jsonb_build_object('ok', false, 'erro', 'token_invalido'); end if;
  if not ot_mod_on(o, 'wachat') then return jsonb_build_object('ok', true, 'off', true); end if;
  if length(t) < 10 or length(t) > 15 or coalesce(trim(p_texto),'') = '' then return jsonb_build_object('ok', true); end if;
  tp := case when p_tipo in ('texto','foto','audio','video','documento','figurinha','outro') then p_tipo else 'outro' end;
  if coalesce(p_de_mim,false) and coalesce(p_origem,'') in ('automatico','sistema') and tp in ('foto','video') then
    select f.midia into mid from wa_fila f
     where f.otica_id=o and f.telefone=t and f.midia is not null and f.status in ('enviando','enviada')
       and coalesce(f.enviando_em, f.criado_em) > now() - interval '15 minutes'
     order by coalesce(f.enviando_em, f.criado_em) desc limit 1;
    if mid ~* '\.(ogg|opus|mp3|m4a|aac|wav)(\?|#|$)' then tp := 'audio'; end if;
  end if;
  insert into wa_msg(otica_id, telefone, nome, de_mim, texto, tipo, origem, wa_id, lido, midia)
  values (o, t, nullif(left(trim(coalesce(p_nome,'')),80),''), coalesce(p_de_mim,false),
          case when tp='audio' and mid is not null then regexp_replace(left(p_texto,4000), '^📷 Foto', '🎤 Áudio') else left(p_texto,4000) end,
          tp, left(coalesce(p_origem,''),20), nullif(left(coalesce(p_wa_id,''),80),''), coalesce(p_de_mim,false), mid)
  on conflict (otica_id, wa_id) where wa_id is not null do nothing;
  return jsonb_build_object('ok', true);
end $function$;
