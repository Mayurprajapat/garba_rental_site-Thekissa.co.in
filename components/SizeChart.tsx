const sizeChartData: SizeChart[] = [
  { label: "S", cm: "80", inches: "31", available: true },
  { label: "M", cm: "85", inches: "33", available: true },
  { label: "L", cm: "90", inches: "35", available: true },
  { label: "XL", cm: "95", inches: "37", available: true },
  { label: "XXL", cm: "100", inches: "39", available: false },
];

export default function SizeChartComponent() {
  return (
    <div className="bg-slate2 rounded-2xl border-white-10 p-8 max-w-md mx-auto">
      <h3 className="text-xl font-bold text-noir text-center pb-4 border-b border-white-15">
        Size Guide (cm & inches)
      </h3>
      <div className="grid grid-cols-2 gap-2 px-4 py-4">
        {sizeChartData.map((size) => (
          <div
            key={size.label}
            className={`border rounded px-3 py-2 text-center ${
              size.available ? "bg-lime text-noir" : "bg-off/10 text-off/60"
            }`}
          >
            <span className="font-medium">{size.label}</span>
            <div className="mt-1 text-xs">
              <span>{size.cm} cm</span>
              <span className="mx-2">•</span>
              <span>{size.inches}″</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center text-off/60">
        <p>Measurements taken while garment is laid flat</p>
        <p>1-2 cm tolerance possible</p>
      </div>
    </div>
  );
}