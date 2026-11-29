// Run with: node --test
var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function figures(items, coupon) {
  return {
    invoice: invoice.computeInvoiceFigures({ items: items, coupon: coupon }),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('invoice matches checkout for mixed GST slabs and capped coupon', function () {
  var result = figures([
    { id: 5, name: 'Oil', hsn: '1508', price: 1120, qty: 2 },
    { id: 7, name: 'Butter', hsn: '0405', price: 260, qty: 1 }
  ], 'SAVE10');
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }),
    result.checkout.lines.map(function (line) { return [line.gstPercent, line.tax]; }));
  ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].forEach(function (key) {
    assert.equal(result.invoice[key], result.checkout[key], key);
  });
});

test('invoice uses mixed 5% and 12% HSN slabs', function () {
  var result = figures([
    { id: 2, name: 'Dal', hsn: '0713', price: 165, qty: 2 },
    { id: 7, name: 'Butter', hsn: '0405', price: 260, qty: 1 }
  ], '');
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 16.5], [12, 31.2]]);
  assert.deepEqual([result.invoice.subtotal, result.invoice.discount, result.invoice.tax, result.invoice.cgst, result.invoice.sgst, result.invoice.total], [590, 0, 47.7, 23.85, 23.85, 637.7]);
  assert.deepEqual([result.checkout.tax, result.checkout.total], [47.7, 637.7]);
});

test('invoice applies SAVE10 before GST', function () {
  var result = figures([
    { id: 1, name: 'Rice', hsn: '1006', price: 640, qty: 1 },
    { id: 4, name: 'Oil', hsn: '1512', price: 190, qty: 2 }
  ], 'SAVE10');
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 28.8], [5, 17.1]]);
  assert.deepEqual([result.invoice.subtotal, result.invoice.discount, result.invoice.tax, result.invoice.cgst, result.invoice.sgst, result.invoice.total], [1020, 102, 45.9, 22.95, 22.95, 963.9]);
  assert.deepEqual([result.checkout.discount, result.checkout.tax, result.checkout.total], [102, 45.9, 963.9]);
});

test('invoice respects the SAVE10 discount cap', function () {
  var result = figures([{ id: 5, name: 'Oil', hsn: '1508', price: 1120, qty: 2 }], 'SAVE10');
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 104.5]]);
  assert.deepEqual([result.invoice.subtotal, result.invoice.discount, result.invoice.tax, result.invoice.cgst, result.invoice.sgst, result.invoice.total], [2240, 150, 104.5, 52.25, 52.25, 2194.5]);
  assert.deepEqual([result.checkout.discount, result.checkout.tax, result.checkout.total], [150, 104.5, 2194.5]);
});

test('CURRENT BEHAVIOUR: 18% items without a coupon match checkout', function () {
  var result = figures([
    { id: 8, name: 'Tea', hsn: '0902', price: 140, qty: 1 },
    { id: 12, name: 'Sherbet', hsn: '2106', price: 180, qty: 2 }
  ], '');
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[18, 25.2], [18, 64.8]]);
  assert.deepEqual([result.invoice.subtotal, result.invoice.discount, result.invoice.tax, result.invoice.cgst, result.invoice.sgst, result.invoice.total], [500, 0, 90, 45, 45, 590]);
  assert.deepEqual([result.checkout.tax, result.checkout.total], [90, 590]);
});
