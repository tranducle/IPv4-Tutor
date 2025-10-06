
import { ProblemDefinition, ProblemTypeId } from './types';

export const PROBLEM_TYPES: ProblemDefinition[] = [
  {
    id: ProblemTypeId.CIDR_TO_SUBNET,
    title: 'CIDR to Subnet Mask',
    description: 'Convert a CIDR notation (e.g., /24) into its corresponding decimal subnet mask (e.g., 255.255.255.0).',
    reviewContent: {
      explanation: `
        CIDR (Classless Inter-Domain Routing) notation represents the number of bits for the network portion of an IP address.
        A subnet mask is a 32-bit number. To convert from CIDR, the first 'n' bits (where n is the CIDR value) are set to 1, and the remaining bits are 0.
        These 32 bits are then grouped into four 8-bit octets and converted to decimal.
      `,
      example: `
        Problem: Convert /22 to a subnet mask.
        1.  Binary Mask: The first 22 bits are 1s, the remaining 10 are 0s.
            11111111.11111111.11111100.00000000
        2.  Convert Octets to Decimal:
            - 11111111 -> 255
            - 11111111 -> 255
            - 11111100 -> 252
            - 00000000 -> 0
        3.  Final Answer: 255.255.252.0
      `,
    },
  },
  {
    id: ProblemTypeId.SUBNET_TO_CIDR,
    title: 'Subnet Mask to CIDR',
    description: 'Convert a decimal subnet mask (e.g., 255.255.255.0) back into its CIDR notation (e.g., /24).',
    reviewContent: {
        explanation: `
          To convert a subnet mask to CIDR, you count the number of contiguous '1' bits from the left in its 32-bit binary representation.
          Each '255' octet contributes 8 bits. For other octets, convert them to binary and count the leading '1's.
        `,
        example: `
          Problem: Convert 255.255.240.0 to CIDR.
          1.  Identify full octets: The first two octets (255.255) are full, contributing 8 + 8 = 16 bits.
          2.  Convert the remaining non-zero octet to binary: 240 is 11110000. This adds 4 more bits.
          3.  Add the bits: 16 (from 255.255) + 4 (from 240) = 20 bits.
          4.  Final Answer: /20
        `,
    },
  },
  {
    id: ProblemTypeId.NETWORK_ADDRESS,
    title: 'Calculate Network Address',
    description: 'Given an IP address and a subnet mask, find the network address for that subnet.',
    reviewContent: {
        explanation: `
          The network address is the first IP address in a subnet and is used to identify the network itself. By definition, it's the address where all host bits are '0'. There are two common methods to calculate it.

          **Method 1: Bitwise AND Operation**
          This is the most direct method. You perform a bitwise AND operation between any IP address in the subnet and the subnet mask.
          - 1 AND 1 = 1
          - 1 AND 0 = 0
          - 0 AND 0 = 0

          **Method 2: Setting Host Bits to 0**
          1.  Determine the number of host bits from the subnet mask (e.g., for /27, there are 32 - 27 = 5 host bits).
          2.  Take any IP address from the subnet and convert it to its 32-bit binary form.
          3.  Identify the host bits (the rightmost bits) and change them all to '0'.
          4.  Convert the new binary number back to decimal to get the network address.
        `,
        example: `
          Problem: Find the network address for IP 192.168.15.37 with subnet mask 255.255.255.224 (/27).

          **Using Method 1 (Bitwise AND):**
          1.  The first three octets of the mask are 255, so the first three octets of the IP (192.168.15) remain unchanged.
          2.  Perform a bitwise AND on the last octet of the IP (37) and the mask (224).
          3.  Last octet:
              - IP (37):      00100101
              - Mask (224):   11100000
              - AND Result:   00100000 -> 32
          4.  Final Answer: 192.168.15.32

          **Using Method 2 (Setting Host Bits to 0):**
          1.  The subnet mask /27 has 27 network bits and 32 - 27 = 5 host bits.
          2.  Take the IP address in binary (focus on the last octet):
              - IP Address (...37): ...00100101
          3.  Change the last 5 host bits to '0's:
              - Binary Result: ...00100000
          4.  Convert the last octet back to decimal: 32
          5.  Final Answer: 192.168.15.32
        `,
    },
  },
  {
    id: ProblemTypeId.BROADCAST_ADDRESS,
    title: 'Calculate Broadcast Address',
    description: 'Given an IP address and a subnet mask, find the broadcast address for that subnet.',
    reviewContent: {
        explanation: `
          The broadcast address is the last IP address in a subnet, used to send a message to all hosts on that network. It is found by setting all the host bits in the address to '1'. There are two common methods to calculate it.

          **Method 1: Using the Wildcard Mask**
          The wildcard mask is the inverse of the subnet mask (calculated as 255.255.255.255 minus the subnet mask). You can find the broadcast address by performing a bitwise OR operation between any IP address in the subnet and the wildcard mask.

          **Method 2: Using the Network Address (Setting Host Bits to 1)**
          1. First, calculate the network address for the subnet.
          2. The subnet mask defines which bits are for the network (1s) and which are for the host (0s).
          3. Take the network address and change all the host bits to 1s. This new address is the broadcast address.
        `,
        example: `
          Problem: Find the broadcast address for IP 192.168.15.37 with subnet mask 255.255.255.224 (/27).

          **Using Method 1 (Wildcard Mask):**
          1.  The wildcard mask is 0.0.0.31 (255.255.255.255 - 255.255.255.224).
          2.  Perform a bitwise OR on the last octet of the IP (37) and the wildcard (31).
          3.  Last octet:
              - IP (37):      00100101
              - Wildcard (31): 00011111
              - OR Result:     00111111 -> 63
          4.  Final Answer: 192.168.15.63

          **Using Method 2 (Setting Host Bits to 1):**
          1.  First, find the network address: 192.168.15.32.
          2.  The subnet mask /27 has 27 network bits and 32 - 27 = 5 host bits.
          3.  Take the network address in binary (focus on the last octet):
              - Network Address (...32): ...00100000
          4.  Change the last 5 host bits to '1's:
              - Binary Result: ...00111111
          5.  Convert the last octet back to decimal: 63
          6.  Final Answer: 192.168.15.63
        `,
    },
  },
   {
    id: ProblemTypeId.USABLE_IPS,
    title: 'Number of Usable IPs',
    description: 'Given a CIDR notation, calculate the total number of usable host IP addresses in the subnet.',
    reviewContent: {
        explanation: `
          First, find the number of host bits: 32 - CIDR value.
          The total number of IP addresses in the subnet is 2 to the power of the number of host bits (2^h).
          The number of usable IPs is always 2 less than the total, because the first address (network) and last address (broadcast) are reserved.
          Formula: Usable IPs = (2^(32-CIDR)) - 2.
        `,
        example: `
          Problem: How many usable IPs are in a /26 subnet?
          1.  Host bits: 32 - 26 = 6.
          2.  Total IPs: 2^6 = 64.
          3.  Usable IPs: 64 - 2 = 62.
          4.  Final Answer: 62
        `,
    },
  },
];
