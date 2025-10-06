import React, { useState, useMemo, useEffect } from 'react';
import { Button } from './Button';

type Mode = 'network' | 'broadcast';

interface AddressCalculatorVisualizerProps {
  mode: Mode;
}

// --- Helper Functions ---
const isValidOctet = (val: string): boolean => {
  const num = parseInt(val, 10);
  return !isNaN(num) && num >= 0 && num <= 255;
};

const decToPaddedBin = (dec: number): string => {
  return dec.toString(2).padStart(8, '0');
};

const binToDec = (bin: string): number => {
    return parseInt(bin, 2);
}

const getWildcardMask = (cidr: number): number[] => {
    const mask = [];
    for (let i = 0; i < 4; i++) {
        const networkBitsInOctet = Math.max(0, Math.min(8, cidr - i * 8));
        const hostBitsInOctet = 8 - networkBitsInOctet;
        let octet = 0;
        for (let j = 0; j < hostBitsInOctet; j++) {
            octet |= (1 << j);
        }
        mask.push(octet);
    }
    return mask;
}

const getSubnetMask = (cidr: number): number[] => {
    const mask = [];
    for (let i = 0; i < 4; i++) {
        let octet = 0;
        const bitsInOctet = Math.max(0, Math.min(8, cidr - i * 8));
        for (let j = 0; j < bitsInOctet; j++) {
            octet |= (1 << (7 - j));
        }
        mask.push(octet);
    }
    return mask;
}


export const AddressCalculatorVisualizer: React.FC<AddressCalculatorVisualizerProps> = ({ mode }) => {
  const initialIp = mode === 'network' ? ['192', '168', '15', '37'] : ['192', '168', '15', '37'];
  const initialCidr = 27;

  const [ipOctets, setIpOctets] = useState<string[]>(initialIp);
  const [cidr, setCidr] = useState<number>(initialCidr);
  const [resultDecimal, setResultDecimal] = useState<number[] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const handleOctetChange = (index: number, value: string) => {
    if (/^\d*$/.test(value) && value.length <= 3) {
      const newOctets = [...ipOctets];
      newOctets[index] = value;
      setIpOctets(newOctets);
    }
  };
  
  const handleCalculate = () => {
    if (ipOctets.every(isValidOctet)) {
      setIsAnimating(true);
      const numericIp = ipOctets.map(o => parseInt(o, 10));
      const mask = mode === 'network' ? getSubnetMask(cidr) : getWildcardMask(cidr);
      
      const calculatedResult = numericIp.map((octet, i) => {
        if(mode === 'network') {
            return octet & mask[i];
        } else {
            // For broadcast, we OR with the wildcard mask
            return octet | mask[i];
        }
      });
      
      // The animation effect
      setTimeout(() => {
        setResultDecimal(calculatedResult);
      }, 100); // Small delay to allow initial state to render
      
      setTimeout(() => {
        setIsAnimating(false);
      }, 1000); // Animation duration
    }
  };

  useEffect(() => {
    // Reset result when inputs change
    setResultDecimal(null);
  }, [ipOctets, cidr]);


  const { ipBinary, maskBinary, resultBinary, isValidInput } = useMemo(() => {
    const valid = ipOctets.every(isValidOctet);
    if (!valid) return { ipBinary: '', maskBinary: '', resultBinary: '', isValidInput: false };

    const numericIp = ipOctets.map(o => parseInt(o, 10));
    const mask = mode === 'network' ? getSubnetMask(cidr) : getWildcardMask(cidr);
    
    return {
      ipBinary: numericIp.map(decToPaddedBin).join(''),
      maskBinary: mask.map(decToPaddedBin).join(''),
      resultBinary: resultDecimal ? resultDecimal.map(decToPaddedBin).join('') : null,
      isValidInput: true,
    };
  }, [ipOctets, cidr, resultDecimal, mode]);
  
  const maskLabel = mode === 'network' ? 'Subnet Mask' : 'Wildcard Mask';

  return (
    <div className="space-y-6">
        {/* --- Inputs --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">IP Address</label>
                <div className="flex items-center space-x-2">
                    {ipOctets.map((octet, index) => (
                        <React.Fragment key={index}>
                        <input
                            type="text"
                            value={octet}
                            onChange={(e) => handleOctetChange(index, e.target.value)}
                            className={`w-16 p-2 text-center bg-slate-700 rounded-md border-2 ${isValidOctet(octet) ? 'border-slate-600' : 'border-red-500'} focus:border-indigo-500 focus:ring-indigo-500 outline-none transition`}
                        />
                        {index < 3 && <span className="text-slate-400">.</span>}
                        </React.Fragment>
                    ))}
                </div>
            </div>
            <div>
                <label htmlFor="cidr-slider" className="block text-sm font-medium text-slate-300 mb-2">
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
        </div>
        
        <div className="text-center">
            <Button onClick={handleCalculate} disabled={!isValidInput || isAnimating}>
                {isAnimating ? 'Calculating...' : 'Animate Calculation'}
            </Button>
        </div>

        <div className="text-sm text-slate-400 p-3 bg-slate-900/50 rounded-md border border-slate-700">
          <p className="font-bold text-slate-300">How this animation works:</p>
          <p className="mt-1">
            After you click the button, the tool will visually demonstrate the calculation. The <span className="px-1.5 py-0.5 rounded bg-yellow-500/80 text-black font-mono text-xs">Host Bits</span> will be highlighted in yellow.
            {mode === 'network'
              ? " These bits will then all flip to '0' to find the Network Address."
              : " These bits will then all flip to '1' to find the Broadcast Address."}
          </p>
        </div>

        {/* --- Binary Display --- */}
        <div className="bg-slate-900 p-4 rounded-lg space-y-4">
            {/* IP Address */}
            <BinaryRow label="IP Address" binaryString={ipBinary} cidr={cidr} />
            
            {/* Mask */}
            <BinaryRow label={maskLabel} binaryString={maskBinary} cidr={cidr} />

            {/* Divider */}
            <div className="border-t border-slate-700 my-2"></div>

            {/* Result */}
            <div className="relative">
                <h3 className="text-sm font-semibold text-slate-400 mb-1">{mode === 'network' ? 'Network Address' : 'Broadcast Address'}</h3>
                <div className="font-mono text-lg tracking-wider space-y-1">
                 {[0, 1, 2, 3].map(octetIndex => (
                    <div key={octetIndex} className="flex items-center space-x-px">
                    {Array.from({ length: 8 }).map((_, bitIndex) => {
                        const globalIndex = octetIndex * 8 + bitIndex;
                        const isHostBit = globalIndex >= cidr;
                        const initialBit = ipBinary[globalIndex];
                        const finalBit = resultBinary ? resultBinary[globalIndex] : initialBit;
                        const bitToShow = (isAnimating && isHostBit) ? initialBit : finalBit;
                        const finalBgColor = finalBit === '1' ? 'bg-emerald-500/80' : 'bg-blue-500/80';

                        return (
                        <span
                            key={globalIndex}
                            className={`
                            w-6 h-6 flex-grow flex items-center justify-center rounded text-sm text-white
                            transition-all duration-500 ease-in-out
                            ${(isAnimating && isHostBit) ? 'bg-yellow-500/80 scale-110' : (resultBinary ? finalBgColor : 'bg-slate-700')}
                            `}
                        >
                            {bitToShow}
                        </span>
                        );
                    })}
                    </div>
                 ))}
                </div>
                <div className="text-center mt-3">
                    <p className="text-slate-300">
                        Result: 
                        <span className={`font-mono text-lg text-white bg-slate-700 px-2 py-1 rounded transition-opacity duration-500 ${resultDecimal ? 'opacity-100' : 'opacity-0'}`}>
                            {resultDecimal ? resultDecimal.join('.') : '...'}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    </div>
  );
};


const BinaryRow: React.FC<{label: string; binaryString: string; cidr: number}> = ({label, binaryString, cidr}) => (
    <div>
        <h3 className="text-sm font-semibold text-slate-400 mb-1">{label}</h3>
        <div className="font-mono text-lg tracking-wider space-y-1">
          {[0, 1, 2, 3].map(octetIndex => (
            <div key={octetIndex} className="flex items-center space-x-px">
              {binaryString.slice(octetIndex * 8, octetIndex * 8 + 8).split('').map((bit, bitIndex) => (
                <span
                  key={bitIndex}
                  className={`
                    w-6 h-6 flex-grow flex items-center justify-center rounded text-sm text-white
                    ${octetIndex * 8 + bitIndex < cidr ? 'bg-blue-500/80' : 'bg-emerald-500/80'}
                  `}
                >
                  {bit}
                </span>
              ))}
            </div>
          ))}
        </div>
    </div>
);