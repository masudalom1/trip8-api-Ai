import { Routes ,Route} from "react-router-dom";
import "./App.css";
import HomePage from "./pages/HomePage";
import Start from "./pages/Start";
import EntryPoint from "./pages/EntryPoint";

function App() {
  return <>
  <div>

    <Routes>
      <Route path="/" element={<HomePage/>}/>
      <Route path="/start" element={<Start/>} />
      <Route path="/entry-point" element={<EntryPoint />} />
    </Routes>
  </div>
  </>;
}

export default App;
