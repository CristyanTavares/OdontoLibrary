'use strict';

const {createHandler}=require('../admin/acesso.cjs');

module.exports=createHandler({
  hotmartToken:process.env.ODONTO_HOTMART_HOTTOK,
  salesToken:process.env.ODONTO_WIAPY_WEBHOOK_TOKEN,
  secret:process.env.ODONTO_SUPABASE_SECRET_KEY,
  password:process.env.ODONTO_ADMIN_PASSWORD
});
