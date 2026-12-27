export default [
  {
    title: '图片样式',
    prop: 'image',
    css: {
      width: 360,
      height: 220,
      objectFit: 'contain',
      rotate: 0,
      opacity: 1,
      borderWidth: {
        top: 1,
        right: 1,
        bottom: 1,
        left: 1
      },
      borderRadius: {
        topLeft: 6,
        topRight: 6,
        bottomLeft: 6,
        bottomRight: 6
      },
      borderColor: '#e5e7eb',
      borderStyle: 'solid',
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      },
      margin: {
        top: 0,
        right: 16,
        bottom: 16,
        left: 0
      }
    }
  },
  {
    title: '图片说明样式',
    prop: 'caption',
    css: {
      width: '100%',
      fontSize: 13,
      fontWeight: 400,
      color: '#5b6573',
      lineHeight: 1.5,
      letterSpacing: 0,
      textAlign: 'center',
      padding: {
        top: 8,
        right: 0,
        bottom: 0,
        left: 0
      },
      margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      }
    }
  }
];
