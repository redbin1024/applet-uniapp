function withData(param) {
  return param < 10 ? '0' + param : '' + param;
}

function getLoopArray(start, end) {
  var start = start || 0;
  var end = end || 1;
  var array = [];
  for (var i = start; i <= end; i++) {
    array.push(withData(i));
  }
  return array;
}

function getMonthDay(year, month) {
  var flag = year % 400 == 0 || (year % 4 == 0 && year % 100 != 0), array = null;
  switch (month) {
    case '01': case '03': case '05': case '07':
    case '08': case '10': case '12':
      array = getLoopArray(1, 31); break;
    case '04': case '06': case '09': case '11':
      array = getLoopArray(1, 30); break;
    case '02':
      array = flag ? getLoopArray(1, 29) : getLoopArray(1, 28); break;
    default:
      array = '月份格式不正确';
  }
  return array;
}

function getNewDateArray() {
  var newDate = new Date();
  var year = withData(newDate.getFullYear());
  var mont = withData(newDate.getMonth() + 1);
  var date = withData(newDate.getDate());
  return [year, mont, date]; // 仅年月日，不含时分秒
}

/**
 * 仅生成年月日三列选择器
 * @param {number} startYear
 * @param {number} endYear
 * @param {string|null} date - 格式：'YYYY-MM-DD' 或 'YYYY-MM-DD HH:mm:ss'（时分秒会被忽略）
 */
function dateTimePicker(startYear, endYear, date) {
  var dateTime = [];
  var dateTimeArray = [[], [], []]; // 只有三列：年月日
  var start = startYear || 1978;
  var end = endYear || 2100;

  // 取日期部分，忽略时间部分
  var defaultDate;
  if (date) {
    var datePart = date.split(' ')[0]; // 取 'YYYY-MM-DD'
    defaultDate = datePart.split('-'); // ['YYYY', 'MM', 'DD']
  } else {
    defaultDate = getNewDateArray();
  }

  dateTimeArray[0] = getLoopArray(start, end);
  dateTimeArray[1] = getLoopArray(1, 12);
  dateTimeArray[2] = getMonthDay(defaultDate[0], defaultDate[1]);

  dateTimeArray.forEach(function(current, index) {
    dateTime.push(current.indexOf(defaultDate[index]));
  });

  return {
    dateTimeArray: dateTimeArray,
    dateTime: dateTime
  };
}

module.exports = {
  dateTimePicker: dateTimePicker,
  getMonthDay: getMonthDay
};
