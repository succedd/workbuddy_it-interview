import {basicSetup, EditorView} from "codemirror";
import {EditorState, Compartment, Prec} from "@codemirror/state";
import {keymap} from "@codemirror/view";
import {indentWithTab} from "@codemirror/commands";
import {html} from "@codemirror/lang-html";
import {css} from "@codemirror/lang-css";
import {javascript} from "@codemirror/lang-javascript";
import {oneDark} from "@codemirror/theme-one-dark";

const langs={html,css,js:javascript};
window.ITIHtmlCodeEditor = function({element,value,mode,onChange,onRun,dark}) {
  const theme=new Compartment();
  const themeFor=(isDark)=>isDark?[oneDark]:[];
  const custom=EditorView.theme({
    "&":{height:"100%",fontSize:"14px"},
    ".cm-scroller":{fontFamily:"var(--font-mono, Consolas, monospace)",overflow:"auto"},
    ".cm-content":{padding:"8px 0",minWidth:"100%"},
    ".cm-gutters":{borderRight:"1px solid var(--border)",fontSize:"12px"},
    ".cm-focused":{outline:"none"}
  });
  const state=EditorState.create({doc:value,extensions:[
    basicSetup,langs[mode](),theme.of(themeFor(dark)),custom,
    Prec.highest(keymap.of([{key:"Mod-Enter",run:()=>{onRun();return true;}},indentWithTab])),
    EditorView.updateListener.of(update=>{if(update.docChanged)onChange(update.state.doc.toString());})
  ]});
  const view=new EditorView({state,parent:element});
  return {
    get:()=>view.state.doc.toString(),
    set:value=>view.dispatch({changes:{from:0,to:view.state.doc.length,insert:value}}),
    focus:()=>view.focus(),measure:()=>view.requestMeasure(),
    jump:(line,column)=>{const d=view.state.doc,l=d.line(Math.max(1,Math.min(d.lines,line))),pos=Math.min(l.to,l.from+Math.max(0,column-1));view.dispatch({selection:{anchor:pos},effects:EditorView.scrollIntoView(pos,{y:"center"})});view.focus();},
    dark:isDark=>view.dispatch({effects:theme.reconfigure(themeFor(isDark))}),
    destroy:()=>view.destroy()
  };
};
