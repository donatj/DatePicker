const assert = require('assert');
const DatePicker = require('../lib/datepicker');

// Exercise the picker without a browser. Only rendering needs the DOM.
function pickerWithRange(utc) {
	const picker = Object.create(DatePicker.prototype);
	picker.pickerInput = { value: '' };
	picker.render = () => {};
	picker.options = {
		date: new Date(),
		days: () => '',
		months: () => '',
		outputFormat: 'Y-m-d',
		pickerDate: null,
		pickerDateUTC: utc,
		minDate: utc ? new Date(Date.UTC(2024, 1, 1)) : new Date(2024, 1, 1),
		maxDate: utc ? new Date(Date.UTC(2024, 1, 29)) : new Date(2024, 1, 29),
	};
	return picker;
}

for (const utc of [true, false]) {
	describe(utc ? 'UTC input' : 'local input', () => {
		it('accepts both limits and restores the last selection outside them', () => {
			const picker = pickerWithRange(utc);
			picker.setPickerDate('2024-02-01');
			assert.deepStrictEqual(picker.getPickerDate(), picker.options.minDate);
			picker.setPickerDate('2024-01-31');
			assert.strictEqual(picker.pickerInput.value, '2024-02-01');
			picker.setPickerDate('2024-02-29');
			assert.deepStrictEqual(picker.getPickerDate(), picker.options.maxDate);
			picker.setPickerDate('2024-03-01');
			assert.strictEqual(picker.pickerInput.value, '2024-02-29');
		});

		it('leaves an empty picker empty and allows clearing a date', () => {
			const picker = pickerWithRange(utc);
			picker.setPickerDate('2024-03-01');
			assert.strictEqual(picker.getPickerDate(), null);
			assert.strictEqual(picker.pickerInput.value, '');
			picker.setPickerDate('2024-02-15');
			picker.setPickerDate('');
			assert.strictEqual(picker.getPickerDate(), null);
		});

		it('checks dates returned by a custom input parser', () => {
			const picker = pickerWithRange(utc);
			const lastDay = new Date(picker.options.maxDate.getTime() + 3600000);
			picker.options.parseUserInput = text => text === 'end' ? lastDay : new Date(0);
			picker.setPickerDate('end');
			picker.setPickerDate('outside');
			assert.strictEqual(picker.getPickerDate(), lastDay);
		});
	});
}
