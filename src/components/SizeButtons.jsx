export default function SizeButtons({ product, value, onPick, label = 'Size' }) {
  return (
    <div className="sizes" role="group" aria-label={label}>
      {product.sizes.map((size) => {
        const left = product.left(size);
        return (
          <button key={size} type="button" aria-pressed={size === value} disabled={!left} title={left ? undefined : 'Sold out'} onClick={() => onPick(size)}>
            {size}
          </button>
        );
      })}
    </div>
  );
}
