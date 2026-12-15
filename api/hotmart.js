'use strict';

const {createWebhook}=require('../admin/hotmart.cjs');

module.exports=createWebhook({
  secret:process.env.ODONTO_SUPABASE_SECRET_KEY,
  token:process.env.ODONTO_HOTMART_HOTTOK
});
