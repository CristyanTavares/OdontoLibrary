'use strict';

const {createHandler}=require('../admin/acesso.cjs');

module.exports=createHandler({
  secret:process.env.ODONTO_SUPABASE_SECRET_KEY,
  password:process.env.ODONTO_ADMIN_PASSWORD
});
