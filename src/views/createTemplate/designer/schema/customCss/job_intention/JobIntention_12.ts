export default [
  {
    "title": "表格行样式",
    "prop": "rowStyle",
    "css": {
      "width": "100%",
      "display": "flex",
      "alignItems": "stretch",
      "borderWidth": {
        "top": 1,
        "right": 0,
        "bottom": 0,
        "left": 0
      },
      "borderColor": "#cfd6dc",
      "borderStyle": "solid",
      "background": "#ffffff",
      "fontSize": 12.5,
      "lineHeight": 1.7
    }
  },
  {
    "title": "标签格样式",
    "prop": "labelCell",
    "css": {
      "width": 96,
      "flexShrink": 0,
      "display": "flex",
      "alignItems": "center",
      "padding": {
        "top": 6,
        "right": 10,
        "bottom": 6,
        "left": 12
      },
      "background": "#f3f6f8",
      "color": "#254665",
      "fontWeight": 600,
      "fontSize": 12.5,
      "borderWidth": {
        "top": 0,
        "right": 1,
        "bottom": 0,
        "left": 0
      },
      "borderColor": "#cfd6dc",
      "borderStyle": "solid"
    }
  },
  {
    "title": "内容格样式",
    "prop": "valueCell",
    "css": {
      "flex": 1,
      "minWidth": 0,
      "display": "flex",
      "alignItems": "center",
      "padding": {
        "top": 6,
        "right": 12,
        "bottom": 6,
        "left": 12
      },
      "color": "#1f2a26",
      "fontSize": 12.5,
      "lineHeight": 1.7,
      "wordBreak": "break-word"
    }
  }
];
