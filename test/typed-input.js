const assert = require('assert');
const { JSDOM } = require('jsdom');
const DatePicker = require('../lib/datepicker');

for (const utc of [true, false]) {
	describe(utc ? 'typed UTC dates' : 'typed local dates', () => {
		it('checks the range when an edited input fires change', () => {
			const dom = new JSDOM('<input type="text">');
			const previous = global.document;
			global.document = dom.window.document;
			try {
				const input = document.querySelector('input');
				const date = day => utc ? new Date(Date.UTC(2024, 1, day)) : new Date(2024, 1, day);
				const picker = new DatePicker(input, {
					date: date(1),
					pickerDateUTC: utc,
					minDate: date(1),
					maxDate: date(29),
					outputFormat: 'Y-m-d',
				});
				const fire = type => input.dispatchEvent(new dom.window.Event(type, { bubbles: true }));
				const edit = text => {
					input.value = text;
					fire('input');
					fire('change');
				};

				edit('2024-01-31');
				assert.strictEqual(input.value, '');
				assert.strictEqual(picker.getPickerDate(), null);

				input.value = '2024-02-29';
				fire('input');
				assert.strictEqual(picker.getPickerDate(), null);
				fire('change');
				assert.deepStrictEqual(picker.getPickerDate(), date(29));

				edit('2024-03-01');
				assert.strictEqual(input.value, '2024-02-29');
				assert.deepStrictEqual(picker.getPickerDate(), date(29));

				edit('');
				assert.strictEqual(picker.getPickerDate(), null);
			} finally {
				dom.window.close();
				if (previous === undefined) delete global.document;
				else global.document = previous;
			}
		});
	});
}
