-- Pedido de avaliação no Google: 7 dias depois da compra, uma vez por venda.
-- Usa a mesma fila do WhatsApp automático (wa_ins). Roda pelo cron 'wa-avaliacao' a cada 15 min.
-- Só envia se: WhatsApp automático ligado, módulo 'pesquisa' ativo, link do Google preenchido e modo 'avaliacao' diferente de 'off'.
create or replace function public.wa_gerar_avaliacao() returns void language plpgsql security definer set search_path=public as $f$
declare o record; v record; cli jsonb; cfg jsonb; prem jsonb; tpl text; txt text; nome_o text; modo text; hoje date := (now() at time zone 'America/Recife')::date;
begin
  for o in select ot.id, ot.nome from oticas ot where exists (select 1 from docs d where d.otica_id=ot.id and d.col='config' and d.id='wa' and d.data->>'on'='true') loop
    if not ot_mod_on(o.id,'pesquisa') then continue; end if;
    select data into cfg from docs where otica_id=o.id and col='config' and id='wa';
    select data into prem from docs where otica_id=o.id and col='config' and id='premium';
    prem := coalesce(prem,'{}'::jsonb);
    if coalesce(prem->>'gLink','')='' then continue; end if;
    modo := coalesce(cfg->'modo'->>'avaliacao','auto');
    if modo='off' then continue; end if;
    tpl := coalesce(nullif(prem->>'pesqTpl',''), 'Olá, {cliente}! Aqui é da {otica}. Esperamos que você esteja gostando dos seus óculos. A sua opinião é muito importante para nós: pode avaliar o nosso atendimento? {link}' || chr(10) || 'Muito obrigado!');
    nome_o := coalesce((select data->>'nome' from docs where otica_id=o.id and col='config' and id='otica'), o.nome);
    for v in select d.data from docs d where d.otica_id=o.id and d.col='vendas' and coalesce(d.data->>'aguardando','false')<>'true' and d.data->>'data' ~ '^\d{4}-\d{2}-\d{2}$' and (d.data->>'data')::date <= hoje-7 and (d.data->>'data')::date >= hoje-365 loop
      select data into cli from docs where otica_id=o.id and col='clientes' and id=v.data->>'clienteId';
      if cli is null then continue; end if;
      if exists (select 1 from wa_fila where otica_id=o.id and tipo='avaliacao' and cliente_id=cli->>'id' and criado_em > now() - interval '60 days') then continue; end if;
      txt := replace(replace(replace(tpl,'{cliente}',wa_pnome(cli->>'nome')),'{otica}',nome_o),'{link}',prem->>'gLink');
      perform wa_ins(o.id, cli->>'id', cli->>'nome', 'avaliacao', cli->>'whatsapp', txt, 'av:'||(v.data->>'id'), now(), now()+interval '45 days', modo='aprovar');
    end loop;
  end loop;
end $f$;
-- agendamento: select cron.schedule('wa-avaliacao', '7,22,37,52 * * * *', $c$select public.wa_gerar_avaliacao()$c$);
-- modo automático para a Óticas DK: update docs set data = jsonb_set(data, '{modo,avaliacao}', '"auto"'::jsonb) where otica_id='4d4bb71e-164b-4aaa-8661-29bcc6a3ad4d' and col='config' and id='wa';
