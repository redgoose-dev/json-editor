import Context from './context.js'
import { getTypeName, checkData, getCountProperty, checkFontShortcut, selectText, pastePlainText, createElementFromHTML } from './libs/util.js'
import { defaultOptions, defaultAddNodeOptions, TYPES, DRAG_EVENT, DRAG_HOVER_NODE_CLASS } from './libs/assets.js'
import { iconSort, iconFold, iconType } from './assets/icons.js'
import lang from './libs/lang.js'

/**
 * json editor core class
 * @param {HTMLElement} wrap
 * @param {object|array|string} src
 */

class JsonEditorCore {

  el = { wrap: null, body: null, tree: null }
  options
  context
  #drag
  #dragEnd = this.#onDragEnd.bind(this)
  #dragMove = this.#onDragMove.bind(this)
  #changeInput = false
  lang = lang

  constructor(wrap, options = {})
  {
    this.el.wrap = typeof wrap === 'string' ? document.querySelector(wrap) : wrap
    this.el.body = document.createElement('div')
    this.el.body.className = 'json-editor'
    this.options = new Proxy(Object.assign({}, defaultOptions, options), {
      get: (obj, prop) => (obj[prop]),
      set: this.#setOptions.bind(this),
    })
    this.updateLanguage()
    this.el.wrap.append(this.el.body)
    this.#changeTheme(this.options.theme)
    this.#changeEdit(this.options.edit)
    this.replace(options.node || {}, {}, false)
    this.#openNodesWithDepth(options.openDepth)
  }

  #setOptions(obj, prop, value)
  {
    obj[prop] = value
    switch (prop)
    {
      case 'theme':
        this.#changeTheme(value)
        break
      case 'edit':
        this.#changeEdit(value)
        break
    }
    return true
  }

  #changeTheme(theme)
  {
    theme = ([ 'system', 'light', 'dark' ].indexOf(theme) > -1) ? theme : 'system'
    this.el.body.dataset.theme = theme
  }

  #template(type, isRoot = false)
  {
    const { lang } = this
    let str = `<li data-type="${type}" class="node${isRoot ? ' root' : ''}">`
    str += `<div class="node__body">`
    if (!isRoot) str += `<div class="sort" title="${lang.nodeChangeSort}">${iconSort}</div>`
    str += `<div class="type"><button type="button" title="${lang.nodeContextMenu}"></button></div>`
    if (type === TYPES.OBJECT || type === TYPES.ARRAY)
    {
      str += `<button type="button" title="${lang.nodeFold}" class="fold">${iconFold}</button>`
    }
    if (!isRoot) str += `<div class="key"></div>`
    str += `<em class="count"></em>`
    if (!isRoot) str += `<div class="value"></div>`
    str += `</div>`
    str += `<div class="node__children"><ul class="tree"></ul></div>`
    str += `</li>`
    return createElementFromHTML(str)
  }

  #createRoot(data)
  {
    const type = getTypeName(data)
    const node = this.#template(type, true)
    this.#setResourceFromNode(node, {
      key: undefined,
      value: data,
      type,
      open: true,
      depth: 0,
    })
    this.#setEventFromNode(node)
    this.el.tree = document.createElement('ul')
    this.el.tree.append(node)
    this.el.body.append(this.el.tree)
    return node
  }

  #selectContextMenu(node, mode, type)
  {
    switch (mode)
    {
      case 'change-type':
        this.changeType(node, type)
        break
      case 'insert':
        this.fold(node, true)
        this.addNode(node, { key: '', value: '', type })
        break
      case 'duplicate':
        this.duplicate(node)
        break
      case 'remove':
        this.removeNode(node)
        break
    }
  }

  #setResourceFromNode(node, opt)
  {
    const { key, value, type, open, depth } = opt
    const isRoot = node.classList.contains('root')
    const body = node.firstElementChild
    // type
    body.querySelector('.type > button').innerHTML = `<i class="type-icon type-icon--${type}">${iconType[type]}</i>`
    // fold
    if (type === TYPES.OBJECT || type === TYPES.ARRAY)
    {
      this.fold(node, open)
    }
    // depth
    if (depth !== undefined) node.dataset.depth = depth
    if (!isRoot)
    {
      // key name
      const keyField = body.querySelector('.key')
      keyField.innerHTML = '<div class="label-field" contenteditable="true" data-placeholder="empty"></div>'
      keyField.firstElementChild.textContent = key ?? ''
      // value
      const valueField = body.querySelector('.value')
      let newValue
      switch (type)
      {
        case TYPES.STRING:
          valueField.innerHTML = '<div contenteditable="true" data-placeholder="empty" class="label-field type-string"></div>'
          valueField.firstElementChild.textContent = String(value)
          break
        case TYPES.NUMBER:
          newValue = Number(value)
          if (isNaN(newValue)) newValue = 0
          valueField.innerHTML = `<input type="number" value="${newValue}" placeholder="0" class="label-field type-number"/>`
          break
        case TYPES.BOOLEAN:
          newValue = value === 'false' ? false : Boolean(value)
          valueField.innerHTML = `<button type="button" data-value="${newValue}" class="label-switch type-boolean"><span><i>${newValue.toString().toUpperCase()}</i></span></button>`
          break
        case TYPES.NULL:
          valueField.innerHTML = `<em class="label-null type-null">NULL</em>`
          break
      }
    }
    // count
    if (type === TYPES.OBJECT || type === TYPES.ARRAY)
    {
      const count = getCountProperty(value)
      body.querySelector('.count').textContent = count
    }
  }

  #setBoolean(button, value)
  {
    const checked = value === 'false' ? false : Boolean(value)
    button.dataset.value = checked
    button.querySelector('i').textContent = checked ? 'TRUE' : 'FALSE'
  }

  #getValue(node)
  {
    const type = node.dataset.type
    const valueField = node.querySelector(':scope > .node__body > .value')
    switch (type)
    {
      case TYPES.OBJECT:
      case TYPES.ARRAY:
        return ''
      case TYPES.STRING:
        return valueField.querySelector('.type-string').innerText || ''
      case TYPES.NUMBER:
        return Number(valueField.querySelector('.type-number').value)
      case TYPES.BOOLEAN:
        return valueField.querySelector('.type-boolean').dataset.value === 'true'
      case TYPES.NULL:
        return null
    }
  }

  #updateTick()
  {
    if (!this.options.live) return
    this.el.wrap.dispatchEvent(new CustomEvent('update', {
      detail: this.#output(),
    }))
  }

  #output(node = this.el.tree.firstElementChild)
  {
    const type = node.dataset.type
    if (type !== TYPES.OBJECT && type !== TYPES.ARRAY) return
    const result = type === TYPES.ARRAY ? [] : {}
    for (const child of node.querySelector(':scope > .node__children > .tree').children)
    {
      const childType = child.dataset.type
      const value = childType === TYPES.OBJECT || childType === TYPES.ARRAY
        ? this.#output(child)
        : this.#getValue(child)
      if (type === TYPES.ARRAY)
      {
        result.push(value)
        continue
      }
      const key = child.querySelector(':scope > .node__body > .key').textContent
      if (key || child.hasAttribute('data-empty-key')) result[key] = value
    }
    return result
  }

  #setNodeCount(node)
  {
    const count = node.querySelector(':scope > .node__children > .tree').childElementCount
    node.querySelector(':scope > .node__body > .count').textContent = count
  }

  #changeEdit(value)
  {
    if (value === 'all')
    {
      this.el.body.removeAttribute('data-edit')
    }
    else
    {
      this.el.body.dataset.edit = value
    }
  }

  /**
   * depth 이하의 노드를 열어준다.
   * @param {number} depth
   */
  #openNodesWithDepth(depth = 0)
  {
    if (!(depth > 0)) return
    for (const node of this.el.body.querySelectorAll('.node:not(.root)'))
    {
      if (Number(node.dataset.depth) < depth) this.fold(node, true)
    }
  }

  #setEventFromNode(node)
  {
    const body = node.firstElementChild
    body.querySelector('.sort')?.addEventListener(DRAG_EVENT.START, e => this.#onDragStart(e))
    body.querySelector('.type > button').addEventListener('click', e => {
      e.stopPropagation()
      if (this.options.edit !== 'all') return
      const wasOpen = this.context?.el.node === node
      this.context?.close()
      if (wasOpen) return
      this.context = new Context(this, node, node.classList.contains('root'))
      this.context.selectItem = this.#selectContextMenu.bind(this)
    })
    body.querySelector('.fold')?.addEventListener('click', () => this.fold(node))
    for (const field of body.querySelectorAll('.label-field'))
    {
      const isKey = field.parentElement.classList.contains('key')
      const isNumber = field.classList.contains('type-number')
      const canEdit = () => isKey ? this.options.edit === 'all' : this.options.edit !== 'none'
      field.addEventListener('keydown', e => {
        if (!canEdit()) return
        if ((isKey && e.code === 'Enter') || (!isNumber && checkFontShortcut(e))) e.preventDefault()
      })
      field.addEventListener('beforeinput', e => {
        if (!canEdit()) e.preventDefault()
      })
      field.addEventListener('input', () => this.#onInputTextField())
      field.addEventListener('blur', () => this.#onBlurTextField())
      if (isNumber) continue
      field.addEventListener('dblclick', e => {
        if (!canEdit()) selectText(e)
      })
      field.addEventListener('paste', e => {
        if (canEdit()) pastePlainText(e)
        else e.preventDefault()
      })
    }
    body.querySelector('.type-boolean')?.addEventListener('click', e => {
      if (this.options.edit === 'none') return
      const button = e.currentTarget
      this.#setBoolean(button, button.dataset.value !== 'true')
      this.#updateTick()
    })
  }

  #onInputTextField()
  {
    this.#changeInput = true
  }
  #onBlurTextField()
  {
    if (this.#changeInput)
    {
      this.#updateTick()
      this.#changeInput = false
    }
  }
  #onDragStart(e)
  {
    if (this.#drag) return
    const node = e.currentTarget.closest('.node')
    const area = node.parentElement
    const nodes = Array.from(area.children)
    if (nodes.length < 2) return
    this.#drag = { node, area, nodes }
    for (const item of nodes) item.addEventListener(DRAG_EVENT.MOVE, this.#dragMove)
    for (const event of DRAG_EVENT.END) window.addEventListener(event, this.#dragEnd)
  }

  #onDragMove(e)
  {
    let node
    if (e.pointerType === 'touch')
    {
      const { clientX, clientY } = e
      const selectedNode = document.elementFromPoint(clientX, clientY)?.closest('.node')
      const isSameArea = this.#drag.nodes.includes(selectedNode)
      if (!isSameArea) return
      node = selectedNode
    }
    else
    {
      node = e.currentTarget
    }
    const body = node.firstElementChild
    // check half
    const { y, height } = body.getBoundingClientRect()
    const checkHalf = height * .5 < e.y - y
    if (!this.#drag.activeNode)
    {
      // set class
      this.el.body.classList.add('dragging')
      this.#drag.area.classList.add('drag-area')
      this.#drag.node.classList.add('drag-select')
    }
    if (this.#drag.activeNode !== node)
    {
      // remove class
      if (this.#drag.activeNode)
      {
        this.#drag.activeNode.classList.remove(...DRAG_HOVER_NODE_CLASS.ALL)
      }
      this.#drag.activeNode = node
    }
    else if (this.#drag.half === checkHalf)
    {
      return
    }
    this.#drag.half = checkHalf
    node.classList.remove(...DRAG_HOVER_NODE_CLASS.ALL)
    node.classList.add(checkHalf ? DRAG_HOVER_NODE_CLASS.END : DRAG_HOVER_NODE_CLASS.START)
  }

  #clearDrag()
  {
    if (!this.#drag) return
    const { node, area, nodes, activeNode } = this.#drag
    this.el.body.classList.remove('dragging')
    area.classList.remove('drag-area')
    node.classList.remove('drag-select')
    activeNode?.classList.remove(...DRAG_HOVER_NODE_CLASS.ALL)
    for (const item of nodes) item.removeEventListener(DRAG_EVENT.MOVE, this.#dragMove)
    for (const event of DRAG_EVENT.END) window.removeEventListener(event, this.#dragEnd)
    this.#drag = undefined
  }

  #onDragEnd(e)
  {
    const { node, activeNode, half } = this.#drag
    this.#clearDrag()
    if (!activeNode || node === activeNode || e.type === 'pointercancel') return
    if (half) activeNode.after(node)
    else activeNode.before(node)
    this.#updateTick()
  }

  /**
   * PUBLIC METHODS
   */

  /**
   * add node
   * @param {HTMLElement} target
   * @param {object} data
   * @param {object} options
   * @param {boolean} useUpdate
   * @param {boolean} useUpdateCount
   */
  addNode(target, data, options = {}, useUpdate = true, useUpdateCount = true)
  {
    options = { ...defaultAddNodeOptions, ...options }
    const { open, callback } = options
    const type = (data.type === undefined) ? getTypeName(data.value) : data.type
    // set node item
    const node = this.#template(type, false)
    if (options.allowEmptyKey) node.dataset.emptyKey = ''
    this.#setResourceFromNode(node, {
      ...data,
      open,
      type,
      depth: Number(target.dataset.depth) + 1,
    })
    this.#setEventFromNode(node)
    // add element
    const ul = target.querySelector(':scope > .node__children > ul')
    ul.append(node)
    // set node count
    if (useUpdateCount) this.#setNodeCount(target)
    // callback
    if (type === TYPES.ARRAY || type === TYPES.OBJECT)
    {
      if (callback && typeof callback === 'function')
      {
        callback(node, data.value)
      }
    }
    if (useUpdate) this.#updateTick()
  }

  /**
   * remove node
   * @param {HTMLElement} node
   * @param {boolean} useUpdate
   */
  removeNode(node, useUpdate = true)
  {
    const parentNode = node.parentElement.closest('.node')
    node.remove()
    this.#setNodeCount(parentNode)
    if (useUpdate) this.#updateTick()
  }

  /**
   * change type
   * @param {HTMLElement} node
   * @param {'object'|'array'|'string'|'number'|'boolean'|'null'} type
   * @param {boolean} useUpdate
   */
  changeType(node, type, useUpdate = true)
  {
    // backup data
    const src = {
      key: node.querySelector(':scope > .node__body .key')?.textContent,
      value: this.#getValue(node),
      type,
      open: node.classList.contains('open'),
      depth: node.dataset.depth,
    }
    const tree = node.querySelector(':scope > .node__children > .tree')
    const template = this.#template(type, node.classList.contains('root'))
    node.firstElementChild.replaceWith(template.firstElementChild)
    node.dataset.type = type
    this.#setResourceFromNode(node, src)
    this.#setEventFromNode(node)
    if (tree.childElementCount) this.#setNodeCount(node)
    if (useUpdate) this.#updateTick()
  }

  changeKey(node, keyword)
  {
    const field = node.querySelector(':scope > .node__body .key > div')
    if (!field) return
    field.textContent = keyword
    this.#updateTick()
  }

  changeValue(node, value)
  {
    const valueField = node.firstElementChild.querySelector('.value')
    switch (node.dataset.type)
    {
      case TYPES.STRING:
        valueField.querySelector('.type-string').textContent = value ?? ''
        break
      case TYPES.NUMBER:
        valueField.querySelector('.type-number').value = Number(value) || 0
        break
      case TYPES.BOOLEAN:
        this.#setBoolean(valueField.querySelector('.type-boolean'), value)
        break
      default:
        return
    }
    this.#updateTick()
  }

  /**
   * duplicate
   * @param {HTMLElement} target
   * @param {boolean} useUpdate
   */
  duplicate(target, useUpdate = true)
  {
    const node = target.cloneNode(true)
    this.#setEventFromNode(node)
    for (const child of node.querySelectorAll('.node')) this.#setEventFromNode(child)
    target.after(node)
    this.#setNodeCount(target.parentElement.closest('.node'))
    if (useUpdate) this.#updateTick()
  }

  /**
   * fold node
   * @param {HTMLElement} node
   * @param {boolean} sw
   */
  fold(node, sw)
  {
    node.classList.toggle('open', sw ?? !node.classList.contains('open'))
  }

  clear()
  {
    if (!this.el.tree) return
    this.replace({}, {}, false)
    this.#updateTick()
  }

  destroy()
  {
    this.context?.close()
    this.#clearDrag()
    this.el.body.remove()
  }

  /**
   * replace
   * @param {object|array|string} data
   * @param {object} options
   * @param {boolean} useUpdate
   */
  replace(data, options = {}, useUpdate = true)
  {
    data = checkData(data)
    this.context?.close()
    this.#clearDrag()
    this.el.body.replaceChildren()
    const item = this.#createRoot(data)
    this.importData(item, data, false, false)
    if (useUpdate) this.#updateTick()
    if (options?.openDepth) this.#openNodesWithDepth(options?.openDepth)
  }

  /**
   * import data
   * @param {HTMLElement} target
   * @param {object|array} data
   * @param {boolean} useUpdate
   * @param {boolean} useUpdateCount
   */
  importData(target, data, useUpdate = true, useUpdateCount = true)
  {
    for (const [ key, value ] of Object.entries(data))
    {
      const options = {
        open: false,
        allowEmptyKey: key === '',
        callback: (node, value) => this.importData(node, value, false, false),
      }
      this.addNode(target, { key, value }, options, false, false)
    }
    if (useUpdateCount) this.#setNodeCount(target)
    if (useUpdate) this.#updateTick()
  }

  /**
   * export
   * @param {HTMLElement} node
   * @param {boolean} json
   * @param {number|boolean} space (number: space count, true: tab, false: 0)
   * @return {array|object|string}
   */
  export(node = undefined, json, space = 2)
  {
    let data = this.#output(node)
    if (json)
    {
      let useSpace = 2
      if (space === true) useSpace = '\t'
      else if (space === false) useSpace = 0
      else if (typeof space === TYPES.NUMBER) useSpace = space
      return JSON.stringify(data, null, useSpace)
    }
    else
    {
      return data
    }
  }

  /**
   * update language
   * for prototype
   */
  updateLanguage() {}

}

export default JsonEditorCore
