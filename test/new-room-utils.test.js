import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildTimelineHeaders,
  buildTimelineRows,
  DAY_WIDTH,
  getCircularDelta,
  getCircularMonthSlots,
  normalizeRoomCards,
  shiftMonth,
} from '../src/sub-pages/guest-capital-sub/newRoom/room-utils.js'

test('shiftMonth 正确处理跨年增减月份与补零格式', () => {
  assert.deepEqual(shiftMonth(2026, 0, -1), { year: 2025, month0: 11, ym: '2025-12' })
  assert.deepEqual(shiftMonth(2026, 11, 1), { year: 2027, month0: 0, ym: '2027-01' })
  assert.deepEqual(shiftMonth(2026, 5, 0), { year: 2026, month0: 5, ym: '2026-06' })
})

test('getCircularDelta 正确计算三槽位循环滑块方向与跨边界偏移', () => {
  assert.equal(getCircularDelta(0, 1), 1)
  assert.equal(getCircularDelta(1, 2), 1)
  assert.equal(getCircularDelta(2, 0), 1)

  assert.equal(getCircularDelta(0, 2), -1)
  assert.equal(getCircularDelta(2, 1), -1)
  assert.equal(getCircularDelta(1, 0), -1)

  assert.equal(getCircularDelta(0, 0), 0)
  assert.equal(getCircularDelta(1, 1), 0)
  assert.equal(getCircularDelta(2, 2), 0)
})

test('getCircularMonthSlots 按当前激活槽位正确排布上月/当月/下月', () => {
  const fromSlot0 = getCircularMonthSlots(0, 2026, 11)
  assert.deepEqual(
    fromSlot0.map((item) => item.ym),
    ['2026-12', '2027-01', '2026-11'],
  )

  const fromSlot1 = getCircularMonthSlots(1, 2027, 0)
  assert.deepEqual(
    fromSlot1.map((item) => item.ym),
    ['2026-12', '2027-01', '2027-02'],
  )

  const fromSlot2 = getCircularMonthSlots(2, 2027, 1)
  assert.deepEqual(
    fromSlot2.map((item) => item.ym),
    ['2027-03', '2027-01', '2027-02'],
  )
})

test('normalizeRoomCards 统一预处理各房态主题、文本与点击能力', () => {
  const cards = normalizeRoomCards([
    { roomId: 1, roomNumber: '101', status: 0 },
    {
      roomId: 2,
      roomNumber: '102',
      status: 1,
      customerId: 'c1',
      customerName: '张三',
      checkInDate: '05-01',
      checkOutDate: '05-28',
    },
    {
      roomId: 3,
      roomNumber: '103',
      status: 2,
      customerId: 'c2',
      customerName: '李四',
      reservationStart: '06-01',
      reservationEnd: '06-28',
    },
    {
      roomId: 4,
      roomNumber: '104',
      status: 3,
      customerId: 'c3',
      reservationStart: '07-01',
      reservationEnd: '07-10',
    },
    {
      roomId: 5,
      roomNumber: '105',
      status: 4,
      customerId: 'c4',
      customerName: '王五',
      checkInDate: '04-01',
      checkOutDate: '04-28',
    },
  ])

  assert.equal(cards.length, 5)
  assert.equal(cards[0].theme, 'sky')
  assert.equal(cards[0].clickable, false)
  assert.equal(cards[0].guestText, '空房')

  assert.equal(cards[1].theme, 'rose')
  assert.equal(cards[1].guestText, '张三')
  assert.equal(cards[1].dateText, '05-01~05-28')

  assert.equal(cards[2].theme, 'orange')
  assert.equal(cards[2].guestText, '李四')
  assert.equal(cards[2].dateText, '06-01~06-28')

  assert.equal(cards[3].theme, 'teal')
  assert.equal(cards[3].guestText, '保留')

  assert.equal(cards[4].theme, 'rose')
  assert.equal(cards[4].guestText, '已退房')
})

test('buildTimelineHeaders 与 buildTimelineRows 过滤空状态并准确计算偏移宽度', () => {
  const { headers, totalWidth, baseTimestamp } = buildTimelineHeaders('2026-01', '2026-02')
  assert.equal(headers.length, 2)
  assert.equal(headers[0].daysInMonth, 31)
  assert.equal(headers[1].daysInMonth, 28)
  assert.equal(totalWidth, (31 + 28) * DAY_WIDTH)

  const rows = buildTimelineRows(
    [
      {
        roomId: 10,
        roomNumber: '201',
        roomName: '尊享套房',
        occupations: [
          { status: 0, startTime: '2026-01-01', endTime: '2026-01-05' },
          {
            status: 1,
            customerId: 'u1',
            customerName: '宝妈A',
            startTime: '2026-01-05',
            endTime: '2026-01-20',
            roomAssignments: [{ roomNumber: '201' }, { roomNumber: '202' }],
          },
        ],
      },
    ],
    baseTimestamp,
  )

  assert.equal(rows.length, 1)
  assert.equal(rows[0].cells.length, 1)
  const cell = rows[0].cells[0]
  assert.equal(cell.offset, 4 * DAY_WIDTH)
  assert.equal(cell.width, 15 * DAY_WIDTH)
  assert.equal(cell.startTime, '01-05')
  assert.equal(cell.endTime, '01-20')
  assert.equal(cell.hasMultiRooms, true)
  assert.equal(cell.roomPath, '201→202')
})
