import React, { useState, useMemo } from 'react';

// Helper function to convert CIDR to subnet mask
const cidrToSubnetMask = (cidr: number): string => {
  if (cidr < 0 || cidr > 32) return 'Invalid CIDR';
  const mask = [];
  for (let i = 0; i < 4; i++) {
    const shift = 8 * i;
    const bitsInOctet = cidr > shift ? Math.min(cidr - shift, 8) : 0;
    let octet = 0;
    for (let j = 0; j < bitsInOctet; j++) {
      octet += 1 << (7 - j);
    }
    mask.push(octet);
  }
  return mask.join('.');
};

export const CidrVisualizer: React.FC<{ initialCidr?: number }> = ({ initialCidr = 24 }) => {
  const [cidr, setCidr] = useState(initialCidr);

  const { binaryMask, subnetMask, networkBits, hostBits } = useMemo(() => {
    const binary = '1'.repeat(cidr) + '0'.repeat(32 - cidr);
    const mask = cidrToSubnetMask(cidr);
    return {
      binaryMask: binary.split(''),
      subnetMask: mask,
      networkBits: cidr,
      hostBits: 32 - cidr,
    };
  }, [cidr]);

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="cidr-slider" className="block text-sm font-medium text-slate-300">
          CIDR Notation: <span className="font-bold text-lg text-indigo-400">/{cidr}</span>
        </label>
        <input
          id="cidr-slider"
          type="range"
          min="0"
          max="32"
          value={cidr}
          onChange={(e) => setCidr(parseInt(e.target.value, 10))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <div className="mt-4 text-sm text-slate-400 p-3 bg-slate-900/50 rounded-md border border-slate-700">
        <p><span className="font-bold text-slate-300">How to use this visualizer:</span> Move the slider to change the CIDR value. Watch how the 32-bit subnet mask changes in real-time.</p>
        <ul className="list-disc list-inside mt-2 space-y-1">
          <li><span className="px-2 py-0.5 rounded bg-blue-500/80 text-white font-mono text-xs">Network Bits (1s)</span> determine the network's identity.</li>
          <li><span className="px-2 py-0.5 rounded bg-emerald-500/80 text-white font-mono text-xs">Host Bits (0s)</span> are available for devices on the network.</li>
        </ul>
      </div>

      <div className="bg-slate-900 p-4 rounded-md">
        <div className="flex justify-between items-center mb-2 text-sm">
          <div className="text-center">
            <span className="font-semibold text-blue-400">Network Part</span>
            <p className="font-mono text-xl">{networkBits} bits</p>
          </div>
          <div className="text-center">
            <span className="font-semibold text-emerald-400">Host Part</span>
            <p className="font-mono text-xl">{hostBits} bits</p>
          </div>
        </div>

        <div className="font-mono text-lg tracking-wider space-y-1">
          {[0, 1, 2, 3].map(octetIndex => (
            <div key={octetIndex} className="flex items-center space-x-px">
              {binaryMask.slice(octetIndex * 8, octetIndex * 8 + 8).map((bit, bitIndex) => (
                <span
                  key={bitIndex}
                  className={`
                    w-6 h-6 flex-grow flex items-center justify-center rounded text-sm
                    ${octetIndex * 8 + bitIndex < cidr ? 'bg-blue-500/80 text-white' : 'bg-emerald-500/80 text-white'}
                  `}
                >
                  {bit}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <p className="text-slate-300">
            Decimal Subnet Mask: <span className="font-mono text-lg text-white bg-slate-700 px-2 py-1 rounded">{subnetMask}</span>
        </p>
      </div>
    </div>
  );
};