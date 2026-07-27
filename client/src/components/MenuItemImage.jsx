const MenuItemImage = ({ item, className = "" }) => {
const [columns = 1, rows = 1] = item.imageGrid || [];
const cell = item.imageCell || 0;
const column = cell % columns;
const row = Math.floor(cell / columns);
const x = columns === 1 ? 0 : (column / (columns - 1)) * 100;
const y = rows === 1 ? 0 : (row / (rows - 1)) * 100;

return (
<div
role="img"
aria-label={item.name}
className={`bg-[#17120c] bg-no-repeat ${className}`}
style={{
backgroundImage: `url(${item.image})`,
backgroundSize: `${columns * 100}% ${rows * 100}%`,
backgroundPosition: `${x}% ${y}%`,
}}
/>
);
};

export default MenuItemImage;
