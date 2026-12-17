/**
 * 작은 DOM 도우미.
 * 문자열은 항상 텍스트 노드로 들어가므로 데이터에 HTML이 섞여 있어도 실행되지 않는다.
 */

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function applyProps(element, props) {
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2).toLowerCase(), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
}

/** h('button', { class: 'button', onClick }, '담기') */
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  applyProps(element, props);
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

export function svg(tag, props = {}, ...children) {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  applyProps(element, props);
  element.append(...children);
  return element;
}
