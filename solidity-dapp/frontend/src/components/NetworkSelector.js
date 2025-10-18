import React, { useState } from 'react';
import './NetworkSelector.css';

/**
 * A component for selecting between different blockchain networks
 * @param {Object} props Component props
 * @param {Array} props.networks List of available networks
 * @param {number} props.currentChainId Currently connected chain ID
 * @param {Function} props.onNetworkSwitch Function to call when user selects a network
 * @returns {JSX.Element} Network selector component
 */
const NetworkSelector = ({ networks, currentChainId, onNetworkSwitch }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Find current network
  const currentNetwork = networks.find(n => n.chainId === currentChainId) || {
    name: 'Unknown Network',
    chainId: currentChainId
  };
  
  // Filter out the current network from options
  const networkOptions = networks.filter(n => n.chainId !== currentChainId);
  
  // Toggle dropdown
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  
  // Handle network selection
  const handleNetworkSelect = (chainId) => {
    setIsOpen(false);
    onNetworkSwitch(chainId);
  };
  
  return (
    <div className="network-selector">
      <div 
        className="network-selector__current" 
        onClick={toggleDropdown}
      >
        <div className={`network-indicator ${currentNetwork.isTestnet ? 'testnet' : 'mainnet'}`}></div>
        <span>{currentNetwork.name}</span>
        <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
      </div>
      
      {isOpen && (
        <div className="network-selector__dropdown">
          {networkOptions.length > 0 ? (
            networkOptions.map((network) => (
              <div 
                key={network.chainId}
                className="network-option"
                onClick={() => handleNetworkSelect(network.chainId)}
              >
                <div className={`network-indicator ${network.isTestnet ? 'testnet' : 'mainnet'}`}></div>
                <span>{network.name}</span>
              </div>
            ))
          ) : (
            <div className="network-option disabled">
              No other networks available
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NetworkSelector;