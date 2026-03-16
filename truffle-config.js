module.exports = {
  networks: {
    ganache: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "*"
    },
    development: {
      host: "127.0.0.1",
      port: 9545,
      network_id: "*" // Match any network id
    }
  },
  compilers: {
    solc: {
      version: "0.5.16",  // Use Solidity 0.5.16
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        }
      }
    }
  }
};
