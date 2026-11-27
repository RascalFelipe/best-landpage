import {notify} from './bridge';
export default function PortalLink({href,children,...props}) {
  if(href.startsWith('/')&&!/\/(?:badges|class-feedback|analytics)(?:[/?#]|$)/.test(href))return null;
  return <a {...props} href={href} onClick={event=>{
    props.onClick?.(event);if(event.defaultPrevented)return;
    if(href.startsWith('/')){event.preventDefault();notify('route',{href});}
  }}>{children}</a>;
}
