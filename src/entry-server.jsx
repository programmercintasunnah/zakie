import { renderToString } from "react-dom/server";
import App from "./App";

export const render = (path = "/") => renderToString(<App path={path} />);
