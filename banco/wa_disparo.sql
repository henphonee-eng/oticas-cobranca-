-- Disparo para clientes (texto, imagem ou áudio) pela fila do WhatsApp automático.
-- Entra como tipo 'campanha': sai no horário, no limite diário e com a pausa entre mensagens da ótica.
-- Pula números inválidos e quem pediu SAIR. Mídia é uma URL pública (bucket ads-midia).
create or replace function public.wa_disparo(p_otica uuid, p_nome text, p_tipo text, p_texto text, p_midia text, p_numeros text[]) returns jsonb language plpgsql security definer set search_path=public as $f$
declare n text; t text; camp text := gen_random_uuid()::text; ok int := 0; inv int := 0; opt int := 0; dup int := 0; ins int;
begin
  if not public.minha_otica(p_otica) then raise exception 'Sem permissão'; end if;
  if coalesce((select data->>'on' from docs where otica_id=p_otica and col='config' and id='wa'),'false')<>'true' then raise exception 'Ligue o WhatsApp automático antes de disparar'; end if;
  if p_tipo not in ('texto','imagem','audio') then raise exception 'Tipo inválido'; end if;
  if coalesce(length(trim(p_texto)),0)=0 and p_midia is null then raise exception 'Escreva o texto ou envie uma imagem ou áudio'; end if;
  if coalesce(array_length(p_numeros,1),0)>1000 then raise exception 'Máximo de 1000 números por disparo'; end if;
  foreach n in array coalesce(p_numeros,'{}') loop
    t := wa_tel(n);
    if t is null then inv := inv+1; continue; end if;
    if exists (select 1 from wa_optout where otica_id=p_otica and telefone=t) then opt := opt+1; continue; end if;
    insert into wa_fila(otica_id,cliente_id,cliente_nome,tipo,telefone,texto,ref,status,enviar_apos,expira_em,midia)
    values (p_otica,null,coalesce(nullif(p_nome,''),'Disparo'),'campanha',t,coalesce(nullif(trim(p_texto),''),' '),'disp:'||camp||':'||t,'aguardando',now(),now()+interval '20 days',p_midia)
    on conflict (otica_id,ref) do nothing;
    get diagnostics ins = row_count;
    if ins>0 then ok := ok+1; else dup := dup+1; end if;
  end loop;
  return jsonb_build_object('ok',ok,'invalidos',inv,'optout',opt,'duplicados',dup,'campanha',camp);
end $f$;
