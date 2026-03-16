// Set environment variables directly
process.env.NODE_ENV = 'development';
process.env.API_KEY = "youreyJhcHAiOiI0OTM6MTg5OCIsInZlciI6IjIuMSIsIm9yZyI6IjEwNDc6NTI0IiwiaWF0IjoxNzM1Njg5NjAwfQ.EzgUIYfH9bXp2kbOg1NPTUel0kMkWCx6j4fsN2nvbuI";
process.env.NETWORK_URL = "http://127.0.0.1:9545";

// Import dependencies correctly
import chalk from 'chalk';
import webpack from 'webpack';
import WebpackDevServer from 'webpack-dev-server';
import historyApiFallback from 'connect-history-api-fallback';
import httpProxyMiddleware from 'http-proxy-middleware';
import detect from 'detect-port';
import { clearConsole } from 'react-dev-utils/clearConsole.js';
import checkRequiredFiles from 'react-dev-utils/checkRequiredFiles.js';
import formatWebpackMessages from 'react-dev-utils/formatWebpackMessages.js';
import getProcessForPort from 'react-dev-utils/getProcessForPort.js';
import openBrowser from 'react-dev-utils/openBrowser.js';
import prompt from 'react-dev-utils/prompt.js'; // Fixed import
import pathExists from 'path-exists';
import config from '../config/webpack.config.dev';
import paths from '../config/paths';

// Import Moesif and Web3
import moesif from 'moesif-ethereum-js';  // Use only this import
import Web3 from 'web3';

// Set Moesif configuration with the API key
const moesifApiKey = process.env.API_KEY;
if (!moesifApiKey) {
  console.error('API_KEY is missing!');
  process.exit(1);
}
moesif.init({
  applicationId: moesifApiKey
});

// Check if required files exist
if (!checkRequiredFiles([paths.appHtml, paths.appIndexJs])) {
  process.exit(1);
}

// Web3 setup to connect with the Ethereum network
const web3 = new Web3(new Web3.providers.HttpProvider(process.env.NETWORK_URL || 'http://127.0.0.1:9545'));

// Development server setup
let DEFAULT_PORT = process.env.PORT || 3000;
let compiler;
let handleCompile;

const isSmokeTest = process.argv.some(arg => arg.indexOf('--smoke-test') > -1);
if (isSmokeTest) {
  handleCompile = function (err, stats) {
    if (err || stats.hasErrors() || stats.hasWarnings()) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  };
}

function setupCompiler(host, port, protocol) {
  compiler = webpack(config, handleCompile);
  compiler.hooks.invalid.tap('invalid', function() {
    clearConsole();
    console.log('Compiling...');
  });

  compiler.hooks.done.tap('done', function(stats) {
    clearConsole();

    const messages = formatWebpackMessages(stats.toJson({}, true));
    const isSuccessful = !messages.errors.length && !messages.warnings.length;
    const showInstructions = isSuccessful;

    if (isSuccessful) {
      console.log(chalk.green('Compiled successfully!'));
    }

    if (showInstructions) {
      console.log(`The app is running at: ${chalk.cyan(protocol + '://' + host + ':' + port + '/')}`);
    }

    if (messages.errors.length) {
      console.log(chalk.red('Failed to compile.'));
      messages.errors.forEach(message => {
        console.log(message);
      });
    }

    if (messages.warnings.length) {
      console.log(chalk.yellow('Compiled with warnings.'));
      messages.warnings.forEach(message => {
        console.log(message);
      });
    }
  });
}

function runDevServer(host, port, protocol) {
  const devServer = new WebpackDevServer(compiler, {
    compress: true,
    clientLogLevel: 'none',
    contentBase: paths.appPublic,
    hot: true,
    publicPath: config.output.publicPath,
    quiet: true,
    watchOptions: { ignored: /node_modules/ },
    https: protocol === "https",
    host: host
  });

  devServer.listen(port, err => {
    if (err) {
      console.log(err);
      return;
    }
    clearConsole();
    console.log(chalk.cyan('Starting the development server...'));
    openBrowser(protocol + '://' + host + ':' + port + '/');
  });
}

function run(port) {
  const protocol = process.env.HTTPS === 'true' ? "https" : "http";
  const host = process.env.HOST || 'localhost';
  setupCompiler(host, port, protocol);
  runDevServer(host, port, protocol);
}

detect(DEFAULT_PORT).then(port => {
  run(port);
});
