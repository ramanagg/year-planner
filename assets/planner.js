/** @format */

const Y = 2027,
	KEY = "planner-2027"
const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
]
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const START = new Date(2026, 11, 29),
	END = new Date(Y, 11, 31)
const inRange = (d) => d >= START && d <= END
const monthName = (m) => MONTHS[(m + 12) % 12]
const monthYear = (m) => monthName(m) + " " + (m < 0 ? Y - 1 : Y)
const first = (m) => (m < 0 ? 29 : 1)
const blank = () => ({
	days: {},
	goals: {},
	habits: [],
	ticks: {},
	notes: {},
	daily: {},
})
let data = blank()
try {
	data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}"))
} catch (e) {}

const $ = (id) => document.getElementById(id)
function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(data))
		$("warn").hidden = true
	} catch (e) {
		$("warn").hidden = false
	}
}
// Build elements with text only, so typed entries are never run as HTML
function el(tag, props, ...kids) {
	const n = Object.assign(document.createElement(tag), props || {})
	n.append(...kids.filter((k) => k != null && k !== false))
	return n
}
const pad = (n) => String(n).padStart(2, "0")
const iso = (d) =>
	d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
const parse = (s) => {
	const [a, b, c] = s.split("-").map(Number)
	return new Date(a, b - 1, c)
}
const offset = (m) => (new Date(Y, m, 1).getDay() + 6) % 7 // Monday = 0
const length = (m) => new Date(Y, m + 1, 0).getDate()
const addDays = (d, n) =>
	new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const todayKey = () => iso(new Date())
const items = (k) => data.days[k] || []

const now = new Date()
let view = "Day"
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
let day = inRange(today) ? today : START
const monthOf = (d) => (d.getFullYear() < Y ? -1 : d.getMonth())
let month = monthOf(day)
const stepMonth = (n) => {
	month = ((month + 1 + n + 13) % 13) - 1
	render()
}

function stepper(title, prev, next) {
	return el(
		"div",
		{ className: "bar" },
		el("button", {
			textContent: "‹",
			ariaLabel: "Previous",
			onclick: prev,
		}),
		el("button", { textContent: "›", ariaLabel: "Next", onclick: next }),
		el("h2", { textContent: title }),
	)
}

// A list of tick-off entries with an add form
function checklist(list, onChange, placeholder, withTime) {
	const box = el("div")
	list.forEach((it, i) => {
		const cb = el("input", {
			type: "checkbox",
			checked: !!it.done,
			onchange: () => {
				it.done = cb.checked
				onChange(list)
			},
		})
		box.append(
			el(
				"div",
				{ className: "item" },
				cb,
				el("span", {
					className: "txt" + (it.done ? " done" : ""),
					textContent: (it.time ? it.time + "  " : "") + it.text,
				}),
				el("button", {
					type: "button",
					textContent: "✕",
					ariaLabel: "Delete",
					onclick: () => {
						list.splice(i, 1)
						onChange(list)
					},
				}),
			),
		)
	})
	const time = withTime
		? el("input", { type: "time", ariaLabel: "Time (optional)" })
		: null
	const text = el("input", { type: "text", placeholder, required: true })
	const form = el(
		"form",
		{
			onsubmit: (e) => {
				e.preventDefault()
				if (!text.value.trim()) return
				list.push({
					text: text.value.trim(),
					time: time ? time.value : "",
					done: false,
				})
				if (withTime)
					list.sort((a, b) =>
						(a.time || "99").localeCompare(b.time || "99"),
					)
				onChange(list)
			},
		},
		time,
		text,
		el("button", { textContent: "Add" }),
	)
	box.append(form)
	return box
}

const dayList = (k, after) =>
	checklist(
		items(k).slice(),
		(list) => {
			if (list.length) data.days[k] = list
			else delete data.days[k]
			save()
			after()
		},
		"Task or event",
		true,
	)

function openDay(k) {
	const d = $("dlg")
	const draw = () => {
		d.replaceChildren(
			el("h2", {
				textContent: parse(k).toLocaleDateString("en-GB", {
					weekday: "long",
					day: "numeric",
					month: "long",
				}),
			}),
			dayList(k, () => {
				draw()
				render()
			}),
			el(
				"p",
				null,
				el("button", {
					textContent: "Open daily page",
					onclick: () => {
						d.close()
						day = parse(k)
						month = monthOf(day)
						go("Day")
					},
				}),
				" ",
				el("button", {
					textContent: "Close",
					onclick: () => d.close(),
				}),
			),
		)
	}
	draw()
	d.showModal()
}

const views = {
	Year() {
		const grid = el("div", { className: "year" })
		;[-1, ...MONTHS.keys()].forEach((m) => {
			const name = m < 0 ? monthYear(m) : monthName(m)
			const mini = el(
				"div",
				{ className: "mini" },
				...DAYS.map((d) => el("span", { textContent: d[0] })),
			)
			for (let i = 0; i < offset(m); i++) mini.append(el("span"))
			for (let n = 1; n <= length(m); n++) {
				const k = iso(new Date(Y, m, n))
				mini.append(
					el("button", {
						textContent: n,
						className:
							(items(k).length ? "has " : "") +
							(k === todayKey() ? "today" : ""),
						onclick: () => openDay(k),
						disabled: !inRange(parse(k)),
					}),
				)
			}
			grid.append(
				el(
					"div",
					{ className: "card" },
					el(
						"h3",
						null,
						el("button", {
							textContent: name,
							onclick: () => {
								month = m
								go("Month")
							},
						}),
					),
					mini,
				),
			)
		})
		return [grid]
	},
	Month() {
		const grid = el(
			"div",
			{ className: "month" },
			...DAYS.map((d) => el("div", { className: "dow", textContent: d })),
		)
		for (let i = 0; i < offset(month); i++)
			grid.append(el("div", { className: "cell other" }))
		for (let n = 1; n <= length(month); n++) {
			const k = iso(new Date(Y, month, n)),
				list = items(k)
			grid.append(
				el(
					"button",
					{
						className: "cell" + (k === todayKey() ? " today" : ""),
						disabled: !inRange(parse(k)),
						onclick: () => openDay(k),
					},
					el("strong", { textContent: n }),
					...list.slice(0, 3).map((it) =>
						el("span", {
							className: "chip" + (it.done ? " done" : ""),
							textContent: it.text,
						}),
					),
					list.length > 3 &&
						el("span", {
							className: "mute",
							textContent: "+" + (list.length - 3) + " more",
						}),
				),
			)
		}
		return [
			stepper(
				monthYear(month),
				() => stepMonth(-1),
				() => stepMonth(1),
			),
			grid,
		]
	},
	Week() {
		const start = addDays(day, -((day.getDay() + 6) % 7))
		const move = (n) => {
			const d = addDays(day, n)
			const s = addDays(d, -((d.getDay() + 6) % 7))
			if (s <= END && addDays(s, 6) >= START) {
				day = inRange(d) ? d : d < START ? START : END
				month = monthOf(day)
				render()
			}
		}
		const fmt = (d) =>
			d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
		const grid = el("div", { className: "week" })
		for (let i = 0; i < 7; i++) {
			const d = addDays(start, i),
				k = iso(d)
			if (!inRange(d)) continue
			grid.append(
				el(
					"div",
					{ className: "card" + (k === todayKey() ? " today" : "") },
					el("h3", {
						textContent:
							DAYS[i] +
							", " +
							fmt(d) +
							(d.getFullYear() !== Y
								? " " + d.getFullYear()
								: ""),
					}),
					dayList(k, render),
				),
			)
		}
		return [
			stepper(
				fmt(start) + " – " + fmt(addDays(start, 6)),
				() => move(-7),
				() => move(7),
			),
			grid,
		]
	},
	Day() {
		const k = iso(day)
		const move = (n) => {
			const d = addDays(day, n)
			if (inRange(d)) {
				day = d
				month = monthOf(d)
				render()
			}
		}
		const info =
			data.daily[k] || (data.daily[k] = { top: ["", "", ""], notes: "" })
		const commit = (list) => {
			if (list.length) data.days[k] = list
			else delete data.days[k]
			save()
			render()
		}
		const all = items(k)
		const row = (it) => {
			const cb = el("input", {
				type: "checkbox",
				checked: !!it.done,
				ariaLabel: "Done",
				onchange: () => {
					it.done = cb.checked
					commit(all)
				},
			})
			return el(
				"div",
				{ className: "item" },
				cb,
				el("span", {
					className: "txt" + (it.done ? " done" : ""),
					textContent: (it.time ? it.time + "  " : "") + it.text,
				}),
				el("button", {
					textContent: "✕",
					ariaLabel: "Delete",
					onclick: () => {
						all.splice(all.indexOf(it), 1)
						commit(all)
					},
				}),
			)
		}
		const sort = () =>
			all.sort((a, b) => (a.time || "99").localeCompare(b.time || "99"))
		const hours = el(
			"div",
			{ className: "card" },
			el("h3", { textContent: "Schedule" }),
		)
		const timed = all.filter((it) => it.time)
		const used = timed.map((it) => Number(it.time.slice(0, 2)))
		for (let h = Math.min(6, ...used); h <= Math.max(22, ...used); h++) {
			const slot = el("input", {
				type: "text",
				ariaLabel: "Add at " + pad(h) + ":00",
				className: "slot",
			})
			const form = el(
				"form",
				{
					className: "hour",
					onsubmit: (e) => {
						e.preventDefault()
						if (!slot.value.trim()) return
						all.push({
							text: slot.value.trim(),
							time: pad(h) + ":00",
							done: false,
						})
						sort()
						commit(all)
					},
				},
				el("span", { className: "mute", textContent: pad(h) + ":00" }),
				slot,
			)
			hours.append(
				form,
				...timed
					.filter((it) => Number(it.time.slice(0, 2)) === h)
					.map(row),
			)
		}
		const top = el(
			"div",
			{ className: "card" },
			el("h3", { textContent: "Top 3 priorities" }),
		)
		info.top.forEach((v, i) => {
			const f = el("input", {
				type: "text",
				value: v,
				placeholder: i + 1 + ".",
				ariaLabel: "Priority " + (i + 1),
				className: "full",
				oninput: () => {
					info.top[i] = f.value
					save()
				},
			})
			top.append(f)
		})
		const todo = el("input", {
			type: "text",
			placeholder: "New to-do",
			required: true,
		})
		const todos = el(
			"div",
			{ className: "card" },
			el("h3", { textContent: "To-do" }),
			...all.filter((it) => !it.time).map(row),
			el(
				"form",
				{
					onsubmit: (e) => {
						e.preventDefault()
						if (!todo.value.trim()) return
						all.push({
							text: todo.value.trim(),
							time: "",
							done: false,
						})
						commit(all)
					},
				},
				todo,
				el("button", { textContent: "Add" }),
			),
		)
		const area = el("textarea", {
			value: info.notes,
			placeholder: "Notes for the day…",
			oninput: () => {
				info.notes = area.value
				save()
			},
		})
		const title = day.toLocaleDateString("en-GB", {
			weekday: "long",
			day: "numeric",
			month: "long",
			year: "numeric",
		})
		return [
			stepper(
				title,
				() => move(-1),
				() => move(1),
			),
			el(
				"div",
				{ className: "two" },
				hours,
				el(
					"div",
					{ className: "stack" },
					top,
					todos,
					el(
						"div",
						{ className: "card" },
						el("h3", { textContent: "Notes" }),
						area,
					),
				),
			),
		]
	},
	Goals() {
		const card = (title, key) =>
			el(
				"div",
				{ className: "card" },
				el("h3", { textContent: title }),
				checklist(
					(data.goals[key] || []).slice(),
					(list) => {
						data.goals[key] = list
						save()
						render()
					},
					"New goal",
				),
			)
		return [
			stepper(
				monthYear(month),
				() => stepMonth(-1),
				() => stepMonth(1),
			),
			el(
				"div",
				{ className: "two" },
				card("Goals for 2027", "year"),
				card("Goals for " + monthYear(month), "m" + month),
			),
		]
	},
	Habits() {
		const head = el("tr", null, el("th", { textContent: "Habit" }))
		for (let n = first(month); n <= length(month); n++)
			head.append(el("th", { textContent: n }))
		head.append(el("th", { textContent: "Total" }))
		const table = el("table", null, head)
		data.habits.forEach((h) => {
			const total = el("td")
			const count = () => {
				let c = 0
				for (let n = first(month); n <= length(month); n++)
					if (data.ticks[h.id + "|" + iso(new Date(Y, month, n))]) c++
				total.textContent = c
			}
			const row = el(
				"tr",
				null,
				el(
					"td",
					null,
					h.name + " ",
					el("button", {
						textContent: "✕",
						ariaLabel: "Delete habit",
						onclick: () => {
							if (
								!confirm(
									'Delete "' +
										h.name +
										'" and all its ticks?',
								)
							)
								return
							data.habits = data.habits.filter((x) => x !== h)
							Object.keys(data.ticks).forEach((k) => {
								if (k.startsWith(h.id + "|"))
									delete data.ticks[k]
							})
							save()
							render()
						},
					}),
				),
			)
			for (let n = first(month); n <= length(month); n++) {
				const k = h.id + "|" + iso(new Date(Y, month, n))
				const cb = el("input", {
					type: "checkbox",
					checked: !!data.ticks[k],
					ariaLabel: h.name + " day " + n,
					onchange: () => {
						if (cb.checked) data.ticks[k] = 1
						else delete data.ticks[k]
						save()
						count()
					},
				})
				row.append(el("td", null, cb))
			}
			count()
			row.append(total)
			table.append(row)
		})
		const name = el("input", {
			type: "text",
			placeholder: "New habit, e.g. Walk 20 minutes",
			required: true,
		})
		const form = el(
			"form",
			{
				onsubmit: (e) => {
					e.preventDefault()
					if (!name.value.trim()) return
					data.habits.push({
						id: "h" + Date.now(),
						name: name.value.trim(),
					})
					save()
					render()
				},
			},
			name,
			el("button", { textContent: "Add habit" }),
		)
		return [
			stepper(
				monthYear(month) + " habits",
				() => stepMonth(-1),
				() => stepMonth(1),
			),
			el(
				"div",
				{ className: "card" },
				el("div", { className: "scroll" }, table),
				form,
			),
		]
	},
	Notes() {
		const area = el("textarea", {
			value: data.notes[month] || "",
			placeholder: "Plans, ideas, things to remember…",
			oninput: () => {
				data.notes[month] = area.value
				save()
			},
		})
		return [
			stepper(
				monthYear(month) + " notes",
				() => stepMonth(-1),
				() => stepMonth(1),
			),
			el("div", { className: "card" }, area),
		]
	},
}

function go(v) {
	view = v
	render()
}
function render() {
	$("nav").replaceChildren(
		...["Day", "Year", "Month", "Week", "Goals", "Habits", "Notes"].map(
			(v) =>
				el("button", {
					textContent: v,
					className: v === view ? "on" : "",
					onclick: () => {
						if (
							(v === "Week" || v === "Day") &&
							monthOf(day) !== month
						)
							day = new Date(Y, month, first(month))
						go(v)
					},
				}),
		),
	)
	$("main").replaceChildren(...views[view]())
}

$("export").onclick = () => {
	const url = URL.createObjectURL(
		new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
	)
	el("a", { href: url, download: "planner-2027-backup.json" }).click()
	setTimeout(() => URL.revokeObjectURL(url), 1000)
}
$("import").onclick = () => $("file").click()
$("file").onchange = async (e) => {
	const f = e.target.files[0]
	if (!f) return
	try {
		const d = JSON.parse(await f.text())
		if (!d || typeof d.days !== "object" || !Array.isArray(d.habits))
			throw 0
		if (confirm("Replace everything in the planner with this backup?")) {
			data = Object.assign(blank(), d)
			save()
			render()
		}
	} catch (err) {
		alert("That file is not a planner backup.")
	}
	e.target.value = ""
}
$("print").onclick = () => window.print()
render()
