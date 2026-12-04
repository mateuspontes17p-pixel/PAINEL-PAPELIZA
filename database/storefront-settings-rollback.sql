-- Remove a tabela de aparência das vitrines. As vitrines voltam ao padrão de cada loja (logo, cores e WhatsApp atuais).
-- Imagens enviadas pelo editor continuam no bucket catalog-images, na pasta de cada loja.
begin;
drop table if exists public.storefront_settings;
notify pgrst,'reload schema';
commit;
