function generateUUID() {
  let uuid = '';
  const hexChars = '0123456789abcdef';

  for (let i = 0; i < 6; i++) {
    const randomChar = Math.floor(Math.random() * 16);
    const char = hexChars[randomChar];
    uuid += char;

    if (i === 7 || i === 11 || i === 15 || i === 19) {
      uuid += '-';
    }
  }

  return uuid;
}

const randomUUID = generateUUID();
console.log(randomUUID);

export { generateUUID };