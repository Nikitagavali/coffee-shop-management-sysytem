import appPy from '../../coffee_shop_management/app.py?raw';
import configPy from '../../coffee_shop_management/config.py?raw';
import databasePy from '../../coffee_shop_management/database.py?raw';
import requirementsTxt from '../../coffee_shop_management/requirements.txt?raw';
import schemaSql from '../../coffee_shop_management/schema.sql?raw';
import readmeMd from '../../coffee_shop_management/README.md?raw';
import styleCss from '../../coffee_shop_management/static/css/style.css?raw';
import scriptJs from '../../coffee_shop_management/static/js/script.js?raw';
import baseHtml from '../../coffee_shop_management/templates/base.html?raw';
import loginHtml from '../../coffee_shop_management/templates/login.html?raw';
import dashboardHtml from '../../coffee_shop_management/templates/dashboard.html?raw';
import productsHtml from '../../coffee_shop_management/templates/products.html?raw';
import addProductHtml from '../../coffee_shop_management/templates/add_product.html?raw';
import editProductHtml from '../../coffee_shop_management/templates/edit_product.html?raw';
import ordersHtml from '../../coffee_shop_management/templates/orders.html?raw';
import addOrderHtml from '../../coffee_shop_management/templates/add_order.html?raw';
import customersHtml from '../../coffee_shop_management/templates/customers.html?raw';
import billingHtml from '../../coffee_shop_management/templates/billing.html?raw';

export interface ProjectFileEntry {
  path: string;
  language: string;
  group: 'Backend & DB' | 'Templates' | 'Static Assets';
  content: string;
}

export const PROJECT_FILES: ProjectFileEntry[] = [
  { path: 'coffee_shop_management/schema.sql', language: 'sql', group: 'Backend & DB', content: schemaSql },
  { path: 'coffee_shop_management/app.py', language: 'python', group: 'Backend & DB', content: appPy },
  { path: 'coffee_shop_management/database.py', language: 'python', group: 'Backend & DB', content: databasePy },
  { path: 'coffee_shop_management/config.py', language: 'python', group: 'Backend & DB', content: configPy },
  { path: 'coffee_shop_management/requirements.txt', language: 'text', group: 'Backend & DB', content: requirementsTxt },
  { path: 'coffee_shop_management/README.md', language: 'markdown', group: 'Backend & DB', content: readmeMd },
  { path: 'coffee_shop_management/templates/base.html', language: 'html', group: 'Templates', content: baseHtml },
  { path: 'coffee_shop_management/templates/login.html', language: 'html', group: 'Templates', content: loginHtml },
  { path: 'coffee_shop_management/templates/dashboard.html', language: 'html', group: 'Templates', content: dashboardHtml },
  { path: 'coffee_shop_management/templates/products.html', language: 'html', group: 'Templates', content: productsHtml },
  { path: 'coffee_shop_management/templates/add_product.html', language: 'html', group: 'Templates', content: addProductHtml },
  { path: 'coffee_shop_management/templates/edit_product.html', language: 'html', group: 'Templates', content: editProductHtml },
  { path: 'coffee_shop_management/templates/orders.html', language: 'html', group: 'Templates', content: ordersHtml },
  { path: 'coffee_shop_management/templates/add_order.html', language: 'html', group: 'Templates', content: addOrderHtml },
  { path: 'coffee_shop_management/templates/customers.html', language: 'html', group: 'Templates', content: customersHtml },
  { path: 'coffee_shop_management/templates/billing.html', language: 'html', group: 'Templates', content: billingHtml },
  { path: 'coffee_shop_management/static/css/style.css', language: 'css', group: 'Static Assets', content: styleCss },
  { path: 'coffee_shop_management/static/js/script.js', language: 'javascript', group: 'Static Assets', content: scriptJs },
];
