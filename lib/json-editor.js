// src/json-editor/libs/util.js
function e(e) {
	if (!e || typeof e != "object") return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || t === Object.prototype;
}
function t(e) {
	let t = document.createElement("template");
	return t.innerHTML = e, t.content.firstElementChild;
}
function n(e) {
	return e == null ? "null" : Array.isArray(e) ? "array" : typeof e == "string" ? "string" : typeof e == "number" ? "number" : typeof e == "boolean" ? "boolean" : "object";
}
function r(t) {
	let n = typeof t == "string" ? JSON.parse(t) : t;
	if (Array.isArray(n) || e(n)) return n;
	throw TypeError("Expected a JSON object or array");
}
function i(t) {
	return Array.isArray(t) ? t.length : e(t) ? Object.keys(t).length : 0;
}
function a(e) {
	if (e.ctrlKey || e.metaKey) switch (e.code) {
		case "KeyB":
		case "KeyI":
		case "KeyU": return !0;
	}
	return !1;
}
function o(e) {
	e.preventDefault();
	let t = e.currentTarget, n = document.createRange();
	n.selectNodeContents(t);
	let r = window.getSelection();
	r.removeAllRanges(), r.addRange(n);
}
function s(e) {
	e.preventDefault();
	let t = e.clipboardData.getData("text/plain");
	document.execCommand("insertText", !1, t);
}
// src/json-editor/libs/assets.js
var c = {
	live: !1,
	theme: "system",
	edit: "all",
	openDepth: 0,
	node: void 0
}, l = {
	open: !0,
	callback: void 0
}, u = {
	OBJECT: "object",
	ARRAY: "array",
	STRING: "string",
	NUMBER: "number",
	BOOLEAN: "boolean",
	NULL: "null"
}, d = {
	START: "pointerdown",
	MOVE: "pointermove",
	END: ["pointerup", "pointercancel"]
}, f = {
	CLICK: "click",
	KEYUP: "keyup"
}, p = {
	START: "drag-over-start",
	END: "drag-over-end",
	ALL: ["drag-over-start", "drag-over-end"]
}, m = "<svg viewBox=\"0 0 16 16\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M6 12L10 8L6 4\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", h = "<svg viewBox=\"0 0 20 20\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><g transform=\"rotate(-90, 10, 10)\"><path d=\"M7 9L10 12L13 9\" fill=\"currentColor\"/><path d=\"M7 9L10 12L13 9H7Z\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg>", g = "<svg viewBox=\"0 0 24 24\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 8C12.5523 8 13 7.55228 13 7C13 6.44772 12.5523 6 12 6C11.4477 6 11 6.44772 11 7C11 7.55228 11.4477 8 12 8Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 18C12.5523 18 13 17.5523 13 17C13 16.4477 12.5523 16 12 16C11.4477 16 11 16.4477 11 17C11 17.5523 11.4477 18 12 18Z\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", _ = {
	object: "<svg viewBox=\"0 0 11 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-object\"><g transform=\"translate(0 1)\"><path d=\"M2.296 5.166C2.296 7.238 3.78 8.162 5.166 8.162C6.538 8.162 8.022 7.238 8.022 5.166C8.022 3.094 6.538 2.156 5.166 2.156C3.78 2.156 2.296 3.094 2.296 5.166ZM0 5.18C0 2.03 2.366 0 5.166 0C7.952 0 10.318 2.03 10.318 5.18C10.318 8.316 7.952 10.346 5.166 10.346C2.366 10.346 0 8.316 0 5.18Z\" fill=\"currentColor\"/></g></svg>",
	array: "<svg viewBox=\"0 0 10 10\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-array\"><path d=\"M7.728 9.926L6.902 7.658H2.87L2.044 9.926H0L3.808 0H6.048L9.828 9.926H7.728ZM4.886 2.142L3.514 5.894H6.258L4.886 2.142Z\" fill=\"currentColor\"/></svg>",
	string: "<svg viewBox=\"0 0 8 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-string\"><g transform=\"translate(0 1)\"><path d=\"M7.39203 2.576L5.65603 3.108C5.55803 2.562 5.11003 1.708 3.85003 1.708C2.91203 1.708 2.29603 2.31 2.29603 2.968C2.29603 3.514 2.64603 3.948 3.37403 4.088L4.76003 4.354C6.56603 4.704 7.53203 5.88 7.53203 7.28C7.53203 8.806 6.25803 10.346 3.94803 10.346C1.31603 10.346 0.154031 8.652 3.05176e-05 7.238L1.79203 6.762C1.87603 7.742 2.56203 8.624 3.96203 8.624C4.99803 8.624 5.57203 8.106 5.57203 7.406C5.57203 6.832 5.13803 6.384 4.36803 6.23L2.98203 5.95C1.40003 5.628 0.378031 4.606 0.378031 3.108C0.378031 1.344 1.96003 0 3.83603 0C6.24403 0 7.16803 1.456 7.39203 2.576Z\" fill=\"currentColor\"/></g></svg>",
	number: "<svg viewBox=\"0 0 9 11\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-number\"><path d=\"M8.47003 9.926H6.44003L1.93203 2.884V9.926H3.05176e-05V0H2.40803L6.53803 6.566V0H8.47003V9.926Z\" fill=\"currentColor\"/></svg>",
	boolean: "<svg viewBox=\"0 0 7 11\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-boolean\"><path d=\"M3.05176e-05 0H3.57003C5.50203 0 6.59403 1.134 6.59403 2.674C6.59403 3.696 5.97803 4.522 5.15203 4.802C6.11803 5.04 6.90203 5.922 6.90203 7.154C6.90203 8.764 5.69803 9.926 3.83603 9.926H3.05176e-05V0ZM1.90403 4.102H3.27603C4.15803 4.102 4.69003 3.612 4.69003 2.856C4.69003 2.1 4.20003 1.624 3.26203 1.624H1.90403V4.102ZM1.90403 8.316H3.47203C4.41003 8.316 4.97003 7.826 4.97003 7.028C4.97003 6.244 4.46603 5.698 3.50003 5.698H1.90403V8.316Z\" fill=\"currentColor\"/></svg>",
	null: "<svg viewBox=\"0 0 8 12\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" class=\"t-null\"><g transform=\"translate(0 1.5)\"><path d=\"M3.808 10.15C1.694 10.15 0 8.848 0 6.412V0H1.932V6.272C1.932 7.574 2.66 8.26 3.808 8.26C4.984 8.26 5.698 7.574 5.698 6.272V0H7.63V6.412C7.63 8.848 5.936 10.15 3.808 10.15Z\" fill=\"currentColor\"/></g></svg>"
}, v = class {
	#e;
	el = {
		node: void 0,
		type: void 0,
		dialog: void 0
	};
	#t;
	#n = () => this.close();
	#r = this.#s.bind(this);
	constructor(e, t, n = !1) {
		this.#e = e, this.el.node = t, this.#t = t.dataset.type, this.el.type = t.querySelector(":scope > .node__body > .type"), this.el.type.classList.add("open"), this.el.dialog = this.#a(this.#i(), this.#t, n), this.el.dialog.addEventListener("click", (e) => e.stopPropagation());
		for (let e of this.el.dialog.querySelectorAll("button")) e.addEventListener("click", (e) => this.#o(e));
		this.#e.el.wrap.dispatchEvent(new CustomEvent("context", { detail: {
			body: this.el.dialog,
			node: this.el.node,
			type: this.#t,
			isRoot: n
		} })), this.el.type.append(this.el.dialog), window.addEventListener(f.CLICK, this.#n), window.addEventListener(f.KEYUP, this.#r);
	}
	#i() {
		let { lang: e } = this.#e;
		return [
			{
				key: "change-type",
				label: e.contextChangeType,
				children: [
					{
						key: u.OBJECT,
						label: e.contextTypeObject
					},
					{
						key: u.ARRAY,
						label: e.contextTypeArray
					},
					{
						key: u.STRING,
						label: e.contextTypeString
					},
					{
						key: u.NUMBER,
						label: e.contextTypeNumber
					},
					{
						key: u.BOOLEAN,
						label: e.contextTypeBoolean
					},
					{
						key: u.NULL,
						label: e.contextTypeNull
					}
				]
			},
			{
				key: "insert",
				label: e.contextInsertNode,
				children: [
					{
						key: u.OBJECT,
						label: e.contextTypeObject
					},
					{
						key: u.ARRAY,
						label: e.contextTypeArray
					},
					{
						key: u.STRING,
						label: e.contextTypeString
					},
					{
						key: u.NUMBER,
						label: e.contextTypeNumber
					},
					{
						key: u.BOOLEAN,
						label: e.contextTypeBoolean
					},
					{
						key: u.NULL,
						label: e.contextTypeNull
					}
				]
			},
			{
				key: "duplicate",
				label: e.contextDuplicate
			},
			{
				key: "remove",
				label: e.contextRemove
			}
		];
	}
	#a(e, n, r = !1) {
		function i(e, t) {
			let i = "", { key: o, label: s, children: c } = e;
			if (r) switch (o) {
				case u.STRING:
				case u.NUMBER:
				case u.BOOLEAN:
				case u.NULL:
					if (t === "change-type") return "";
					break;
				case "duplicate":
				case "remove": return "";
			}
			let l = "", d = "", f = "";
			switch (o) {
				case "change-type":
					l = " class=\"dropdown\"", f = " disabled";
					break;
				case "insert":
					if ([
						u.STRING,
						u.NUMBER,
						u.BOOLEAN,
						u.NULL
					].indexOf(n) > -1) return "";
					l = " class=\"dropdown\"", f = " disabled";
					break;
				case "duplicate":
					l = " class=\"duplicate\"", f = " data-mode=\"duplicate\"";
					break;
				case "remove":
					l = " class=\"remove\"", f = " data-mode=\"remove\"";
					break;
				case u.OBJECT:
				case u.ARRAY:
				case u.STRING:
				case u.NUMBER:
				case u.BOOLEAN:
				case u.NULL: l = " class=\"type\"", d = `<i class="type-icon type-icon--${o}">${_[o]}</i>`, f = ` data-mode="${t}" data-type="${o}"`, t === "change-type" && o === n && (f = " disabled");
			}
			return i += `<li${l}>`, i += `<button type="button"${f}>`, i += d, i += `<em class="label">${s}</em>`, (o === "change-type" || o === "insert") && (i += `<span class="arrow">${m}</span>`), i += "</button>", c?.length > 0 && (i += "<div class=\"children\">", i += a(c, o), i += "</div>"), i += "</li>";
		}
		function a(e, t = void 0) {
			let n = "<ol>";
			for (let r in e) n += i(e[r], t);
			return n += "</ol>";
		}
		let o = `<nav class="context${r ? " is-root" : ""}">`;
		return o += a(e), o += "</nav>", t(o);
	}
	#o(e) {
		let { mode: t, type: n = "" } = e.currentTarget.dataset;
		this.close(), this.selectItem && typeof this.selectItem == "function" && this.selectItem(this.el.node, t, n);
	}
	#s(e) {
		e.code === "Escape" && this.close();
	}
	close() {
		this.el.type.classList.remove("open"), this.el.dialog.remove(), window.removeEventListener(f.CLICK, this.#n), window.removeEventListener(f.KEYUP, this.#r), delete this.#e.context;
	}
}, y = {
	nodeChangeSort: "Change node sort",
	nodeContextMenu: "Node context menu",
	nodeFold: "Collapse/Expand",
	contextChangeType: "Change type",
	contextInsertNode: "Insert",
	contextTypeObject: "Object",
	contextTypeArray: "Array",
	contextTypeString: "String",
	contextTypeNumber: "Number",
	contextTypeBoolean: "Boolean",
	contextTypeNull: "Null",
	contextDuplicate: "Duplicate",
	contextRemove: "Remove"
}, b = class {
	el = {
		wrap: null,
		body: null,
		tree: null
	};
	options;
	context;
	#e;
	#t = this.#C.bind(this);
	#n = this.#x.bind(this);
	#r = !1;
	lang = y;
	constructor(e, t = {}) {
		this.el.wrap = typeof e == "string" ? document.querySelector(e) : e, this.el.body = document.createElement("div"), this.el.body.className = "json-editor", this.options = new Proxy(Object.assign({}, c, t), {
			get: (e, t) => e[t],
			set: this.#i.bind(this)
		}), this.updateLanguage(), this.el.wrap.append(this.el.body), this.#a(this.options.theme), this.#h(this.options.edit), this.replace(t.node || {}, {}, !1), this.#g(t.openDepth);
	}
	#i(e, t, n) {
		switch (e[t] = n, t) {
			case "theme":
				this.#a(n);
				break;
			case "edit": this.#h(n);
		}
		return !0;
	}
	#a(e) {
		e = [
			"system",
			"light",
			"dark"
		].indexOf(e) > -1 ? e : "system", this.el.body.dataset.theme = e;
	}
	#o(e, n = !1) {
		let { lang: r } = this, i = `<li data-type="${e}" class="node${n ? " root" : ""}">`;
		return i += "<div class=\"node__body\">", n || (i += `<div class="sort" title="${r.nodeChangeSort}">${g}</div>`), i += `<div class="type"><button type="button" title="${r.nodeContextMenu}"></button></div>`, (e === u.OBJECT || e === u.ARRAY) && (i += `<button type="button" title="${r.nodeFold}" class="fold">${h}</button>`), n || (i += "<div class=\"key\"></div>"), i += "<em class=\"count\"></em>", n || (i += "<div class=\"value\"></div>"), i += "</div>", i += "<div class=\"node__children\"><ul class=\"tree\"></ul></div>", i += "</li>", t(i);
	}
	#s(e) {
		let t = n(e), r = this.#o(t, !0);
		return this.#l(r, {
			key: void 0,
			value: e,
			type: t,
			open: !0,
			depth: 0
		}), this.#_(r), this.el.tree = document.createElement("ul"), this.el.tree.append(r), this.el.body.append(this.el.tree), r;
	}
	#c(e, t, n) {
		switch (t) {
			case "change-type":
				this.changeType(e, n);
				break;
			case "insert":
				this.fold(e, !0), this.addNode(e, {
					key: "",
					value: "",
					type: n
				});
				break;
			case "duplicate":
				this.duplicate(e);
				break;
			case "remove": this.removeNode(e);
		}
	}
	#l(e, t) {
		let { key: n, value: r, type: a, open: o, depth: s } = t, c = e.classList.contains("root"), l = e.firstElementChild;
		if (l.querySelector(".type > button").innerHTML = `<i class="type-icon type-icon--${a}">${_[a]}</i>`, (a === u.OBJECT || a === u.ARRAY) && this.fold(e, o), s !== void 0 && (e.dataset.depth = s), !c) {
			let e = l.querySelector(".key");
			e.innerHTML = "<div class=\"label-field\" contenteditable=\"true\" data-placeholder=\"empty\"></div>", e.firstElementChild.textContent = n ?? "";
			let t = l.querySelector(".value"), i;
			switch (a) {
				case u.STRING:
					t.innerHTML = "<div contenteditable=\"true\" data-placeholder=\"empty\" class=\"label-field type-string\"></div>", t.firstElementChild.textContent = String(r);
					break;
				case u.NUMBER:
					i = Number(r), isNaN(i) && (i = 0), t.innerHTML = `<input type="number" value="${i}" placeholder="0" class="label-field type-number"/>`;
					break;
				case u.BOOLEAN:
					i = r !== "false" && !!r, t.innerHTML = `<button type="button" data-value="${i}" class="label-switch type-boolean"><span><i>${i.toString().toUpperCase()}</i></span></button>`;
					break;
				case u.NULL: t.innerHTML = "<em class=\"label-null type-null\">NULL</em>";
			}
		}
		if (a === u.OBJECT || a === u.ARRAY) {
			let e = i(r);
			l.querySelector(".count").textContent = e;
		}
	}
	#u(e, t) {
		let n = t !== "false" && !!t;
		e.dataset.value = n, e.querySelector("i").textContent = n ? "TRUE" : "FALSE";
	}
	#d(e) {
		let t = e.dataset.type, n = e.querySelector(":scope > .node__body > .value");
		switch (t) {
			case u.OBJECT:
			case u.ARRAY: return "";
			case u.STRING: return n.querySelector(".type-string").innerText || "";
			case u.NUMBER: return Number(n.querySelector(".type-number").value);
			case u.BOOLEAN: return n.querySelector(".type-boolean").dataset.value === "true";
			case u.NULL: return null;
		}
	}
	#f() {
		this.options.live && this.el.wrap.dispatchEvent(new CustomEvent("update", { detail: this.#p() }));
	}
	#p(e = this.el.tree.firstElementChild) {
		let t = e.dataset.type;
		if (t !== u.OBJECT && t !== u.ARRAY) return;
		let n = t === u.ARRAY ? [] : {};
		for (let r of e.querySelector(":scope > .node__children > .tree").children) {
			let e = r.dataset.type, i = e === u.OBJECT || e === u.ARRAY ? this.#p(r) : this.#d(r);
			if (t === u.ARRAY) {
				n.push(i);
				continue;
			}
			let a = r.querySelector(":scope > .node__body > .key").textContent;
			(a || r.hasAttribute("data-empty-key")) && (n[a] = i);
		}
		return n;
	}
	#m(e) {
		let t = e.querySelector(":scope > .node__children > .tree").childElementCount;
		e.querySelector(":scope > .node__body > .count").textContent = t;
	}
	#h(e) {
		e === "all" ? this.el.body.removeAttribute("data-edit") : this.el.body.dataset.edit = e;
	}
	#g(e = 0) {
		if (e > 0) for (let t of this.el.body.querySelectorAll(".node:not(.root)")) Number(t.dataset.depth) < e && this.fold(t, !0);
	}
	#_(e) {
		let t = e.firstElementChild;
		t.querySelector(".sort")?.addEventListener(d.START, (e) => this.#b(e)), t.querySelector(".type > button").addEventListener("click", (t) => {
			if (t.stopPropagation(), this.options.edit !== "all") return;
			let n = this.context?.el.node === e;
			this.context?.close(), n || (this.context = new v(this, e, e.classList.contains("root")), this.context.selectItem = this.#c.bind(this));
		}), t.querySelector(".fold")?.addEventListener("click", () => this.fold(e));
		for (let e of t.querySelectorAll(".label-field")) {
			let t = e.parentElement.classList.contains("key"), n = e.classList.contains("type-number"), r = () => t ? this.options.edit === "all" : this.options.edit !== "none";
			e.addEventListener("keydown", (e) => {
				r() && (t && e.code === "Enter" || !n && a(e)) && e.preventDefault();
			}), e.addEventListener("beforeinput", (e) => {
				r() || e.preventDefault();
			}), e.addEventListener("input", () => this.#v()), e.addEventListener("blur", () => this.#y()), n || (e.addEventListener("dblclick", (e) => {
				r() || o(e);
			}), e.addEventListener("paste", (e) => {
				r() ? s(e) : e.preventDefault();
			}));
		}
		t.querySelector(".type-boolean")?.addEventListener("click", (e) => {
			if (this.options.edit === "none") return;
			let t = e.currentTarget;
			this.#u(t, t.dataset.value !== "true"), this.#f();
		});
	}
	#v() {
		this.#r = !0;
	}
	#y() {
		this.#r &&= (this.#f(), !1);
	}
	#b(e) {
		if (this.#e) return;
		let t = e.currentTarget.closest(".node"), n = t.parentElement, r = Array.from(n.children);
		if (!(r.length < 2)) {
			this.#e = {
				node: t,
				area: n,
				nodes: r
			};
			for (let e of r) e.addEventListener(d.MOVE, this.#n);
			for (let e of d.END) window.addEventListener(e, this.#t);
		}
	}
	#x(e) {
		let t;
		if (e.pointerType === "touch") {
			let { clientX: n, clientY: r } = e, i = document.elementFromPoint(n, r)?.closest(".node");
			if (!this.#e.nodes.includes(i)) return;
			t = i;
		} else t = e.currentTarget;
		let { y: n, height: r } = t.firstElementChild.getBoundingClientRect(), i = r * .5 < e.y - n;
		if (this.#e.activeNode || (this.el.body.classList.add("dragging"), this.#e.area.classList.add("drag-area"), this.#e.node.classList.add("drag-select")), this.#e.activeNode !== t) this.#e.activeNode && this.#e.activeNode.classList.remove(...p.ALL), this.#e.activeNode = t;
		else if (this.#e.half === i) return;
		this.#e.half = i, t.classList.remove(...p.ALL), t.classList.add(i ? p.END : p.START);
	}
	#S() {
		if (!this.#e) return;
		let { node: e, area: t, nodes: n, activeNode: r } = this.#e;
		this.el.body.classList.remove("dragging"), t.classList.remove("drag-area"), e.classList.remove("drag-select"), r?.classList.remove(...p.ALL);
		for (let e of n) e.removeEventListener(d.MOVE, this.#n);
		for (let e of d.END) window.removeEventListener(e, this.#t);
		this.#e = void 0;
	}
	#C(e) {
		let { node: t, activeNode: n, half: r } = this.#e;
		this.#S(), n && t !== n && e.type !== "pointercancel" && (r ? n.after(t) : n.before(t), this.#f());
	}
	addNode(e, t, r = {}, i = !0, a = !0) {
		r = {
			...l,
			...r
		};
		let { open: o, callback: s } = r, c = t.type === void 0 ? n(t.value) : t.type, d = this.#o(c, !1);
		r.allowEmptyKey && (d.dataset.emptyKey = ""), this.#l(d, {
			...t,
			open: o,
			type: c,
			depth: Number(e.dataset.depth) + 1
		}), this.#_(d), e.querySelector(":scope > .node__children > ul").append(d), a && this.#m(e), (c === u.ARRAY || c === u.OBJECT) && s && typeof s == "function" && s(d, t.value), i && this.#f();
	}
	removeNode(e, t = !0) {
		let n = e.parentElement.closest(".node");
		e.remove(), this.#m(n), t && this.#f();
	}
	changeType(e, t, n = !0) {
		let r = {
			key: e.querySelector(":scope > .node__body .key")?.textContent,
			value: this.#d(e),
			type: t,
			open: e.classList.contains("open"),
			depth: e.dataset.depth
		}, i = e.querySelector(":scope > .node__children > .tree"), a = this.#o(t, e.classList.contains("root"));
		e.firstElementChild.replaceWith(a.firstElementChild), e.dataset.type = t, this.#l(e, r), this.#_(e), i.childElementCount && this.#m(e), n && this.#f();
	}
	changeKey(e, t) {
		let n = e.querySelector(":scope > .node__body .key > div");
		n && (n.textContent = t, this.#f());
	}
	changeValue(e, t) {
		let n = e.firstElementChild.querySelector(".value");
		switch (e.dataset.type) {
			case u.STRING:
				n.querySelector(".type-string").textContent = t ?? "";
				break;
			case u.NUMBER:
				n.querySelector(".type-number").value = Number(t) || 0;
				break;
			case u.BOOLEAN:
				this.#u(n.querySelector(".type-boolean"), t);
				break;
			default: return;
		}
		this.#f();
	}
	duplicate(e, t = !0) {
		let n = e.cloneNode(!0);
		this.#_(n);
		for (let e of n.querySelectorAll(".node")) this.#_(e);
		e.after(n), this.#m(e.parentElement.closest(".node")), t && this.#f();
	}
	fold(e, t) {
		e.classList.toggle("open", t ?? !e.classList.contains("open"));
	}
	clear() {
		this.el.tree && (this.replace({}, {}, !1), this.#f());
	}
	destroy() {
		this.context?.close(), this.#S(), this.el.body.remove();
	}
	replace(e, t = {}, n = !0) {
		e = r(e), this.context?.close(), this.#S(), this.el.body.replaceChildren();
		let i = this.#s(e);
		this.importData(i, e, !1, !1), n && this.#f(), t?.openDepth && this.#g(t?.openDepth);
	}
	importData(e, t, n = !0, r = !0) {
		for (let [n, r] of Object.entries(t)) {
			let t = {
				open: !1,
				allowEmptyKey: n === "",
				callback: (e, t) => this.importData(e, t, !1, !1)
			};
			this.addNode(e, {
				key: n,
				value: r
			}, t, !1, !1);
		}
		r && this.#m(e), n && this.#f();
	}
	export(e = void 0, t, n = 2) {
		let r = this.#p(e);
		if (t) {
			let e = 2;
			return n === !0 ? e = "	" : n === !1 ? e = 0 : typeof n === u.NUMBER && (e = n), JSON.stringify(r, null, e);
		}
		return r;
	}
	updateLanguage() {}
};
export { b as default };
