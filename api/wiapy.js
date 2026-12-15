'use strict';

const {createWebhook}=require('../admin/wiapy.cjs');

module.exports=createWebhook({
  secret:process.env.ODONTO_SUPABASE_SECRET_KEY,
  token:process.env.ODONTO_WIAPY_WEBHOOK_TOKEN
});
