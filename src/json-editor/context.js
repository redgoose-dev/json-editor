import { createElementFromHTML } from './libs/util.js'
import { TYPES, CONTEXT_EVENT } from './libs/assets.js'
import { iconArrow, iconType } from './assets/icons.js'

class Context {

  #parent
  el = {
    node: undefined,
    type: undefined,
    dialog: undefined,
  }
  #type
  #windowClick = () => this.close()
  #windowKeyup = this.#onKeyupWindow.bind(this)

  constructor(parent, node, isRoot = false)
  {
    this.#parent = parent
    this.el.node = node
    this.#type = node.dataset.type
    this.el.type = node.querySelector(':scope > .node__body > .type')
    this.el.type.classList.add('open')
    this.el.dialog = this.#template(this.#setupTree(), this.#type, isRoot)
    this.el.dialog.addEventListener('click', e => e.stopPropagation())
    for (const button of this.el.dialog.querySelectorAll('button'))
    {
      button.addEventListener('click', e => this.#onClickItem(e))
    }
    // custom context
    this.#parent.el.wrap.dispatchEvent(new CustomEvent('context', {
      detail: {
        body: this.el.dialog,
        node: this.el.node,
        type: this.#type,
        isRoot,
      },
    }))
    // append
    this.el.type.append(this.el.dialog)
    // set events
    window.addEventListener(CONTEXT_EVENT.CLICK, this.#windowClick)
    window.addEventListener(CONTEXT_EVENT.KEYUP, this.#windowKeyup)
  }

  #setupTree()
  {
    const { lang } = this.#parent
    return [
      {
        key : 'change-type',
        label: lang.contextChangeType, // Change type
        children : [
          {
            key: TYPES.OBJECT,
            label: lang.contextTypeObject, // Object
          },
          {
            key: TYPES.ARRAY,
            label : lang.contextTypeArray, // Array
          },
          {
            key: TYPES.STRING,
            label : lang.contextTypeString, // String
          },
          {
            key: TYPES.NUMBER,
            label : lang.contextTypeNumber, // Number
          },
          {
            key: TYPES.BOOLEAN,
            label : lang.contextTypeBoolean, // Boolean
          },
          {
            key: TYPES.NULL,
            label : lang.contextTypeNull, // Null
          },
        ]
      },
      {
        key: 'insert',
        label : lang.contextInsertNode, // Insert
        children : [
          {
            key: TYPES.OBJECT,
            label: lang.contextTypeObject, // Object
          },
          {
            key: TYPES.ARRAY,
            label : lang.contextTypeArray, // Array
          },
          {
            key: TYPES.STRING,
            label : lang.contextTypeString, // String
          },
          {
            key: TYPES.NUMBER,
            label : lang.contextTypeNumber, // Number
          },
          {
            key: TYPES.BOOLEAN,
            label : lang.contextTypeBoolean, // Boolean
          },
          {
            key: TYPES.NULL,
            label : lang.contextTypeNull, // Null
          },
        ]
      },
      {
        key: 'duplicate',
        label : lang.contextDuplicate, // Duplicate
      },
      {
        key: 'remove',
        label : lang.contextRemove, // Remove
      },
    ]
  }

  #template(src, type, isRoot = false)
  {
    function item(obj, parentType)
    {
      let str = ''
      const { key, label, children } = obj
      if (isRoot)
      {
        switch (key)
        {
          case TYPES.STRING:
          case TYPES.NUMBER:
          case TYPES.BOOLEAN:
          case TYPES.NULL:
            if (parentType === 'change-type') return ''
            break
          case 'duplicate':
          case 'remove':
            return ''
        }
      }
      let attr = ''
      let typeIcon = ''
      let buttonAttr = ''
      switch (key)
      {
        case 'change-type':
          attr = ` class="dropdown"`
          buttonAttr = ' disabled'
          break
        case 'insert':
          if ([TYPES.STRING, TYPES.NUMBER, TYPES.BOOLEAN, TYPES.NULL].indexOf(type) > -1) return ''
          attr = ` class="dropdown"`
          buttonAttr = ' disabled'
          break
        case 'duplicate':
          attr = ` class="duplicate"`
          buttonAttr = ' data-mode="duplicate"'
          break
        case 'remove':
          attr = ` class="remove"`
          buttonAttr = ' data-mode="remove"'
          break
        case TYPES.OBJECT:
        case TYPES.ARRAY:
        case TYPES.STRING:
        case TYPES.NUMBER:
        case TYPES.BOOLEAN:
        case TYPES.NULL:
          attr = ` class="type"`
          typeIcon = `<i class="type-icon type-icon--${key}">${iconType[key]}</i>`
          buttonAttr = ` data-mode="${parentType}" data-type="${key}"`
          if (parentType === 'change-type')
          {
            if (key === type) buttonAttr = ' disabled'
          }
          break
      }
      str += `<li${attr}>`
      str += `<button type="button"${buttonAttr}>`
      str += typeIcon
      str += `<em class="label">${label}</em>`
      if (key === 'change-type' || key === 'insert')
      {
        str += `<span class="arrow">${iconArrow}</span>`
      }
      str += `</button>`
      if (children?.length > 0)
      {
        str += `<div class="children">`
        str += items(children, key)
        str += `</div>`
      }
      str += `</li>`
      return str
    }
    function items(obj, parentType = undefined)
    {
      let str = `<ol>`
      for (let o in obj)
      {
        str += item(obj[o], parentType)
      }
      str += `</ol>`
      return str
    }
    let str = `<nav class="context${isRoot ? ' is-root' : ''}">`
    str += items(src)
    str += `</nav>`
    return createElementFromHTML(str)
  }

  #onClickItem(e)
  {
    const { mode, type = '' } = e.currentTarget.dataset
    this.close()
    if (this.selectItem && typeof this.selectItem === 'function')
    {
      this.selectItem(this.el.node, mode, type)
    }
  }

  #onKeyupWindow(e)
  {
    if (e.code === 'Escape') this.close()
  }

  close()
  {
    this.el.type.classList.remove('open')
    this.el.dialog.remove()
    window.removeEventListener(CONTEXT_EVENT.CLICK, this.#windowClick)
    window.removeEventListener(CONTEXT_EVENT.KEYUP, this.#windowKeyup)
    delete this.#parent.context
  }

}

export default Context
