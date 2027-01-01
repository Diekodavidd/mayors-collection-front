import { createContext, useContext, useMemo, useState } from 'react';

/* While the rail is on screen, the header is painted the colour of the wall behind it. */
const Wall = createContext(null);
export const useWall = () => useContext(Wall);

export function WallProvider({ children }) {
  const [wall, setWall] = useState(null);
  const value = useMemo(() => ({ wall, setWall }), [wall]);
  return <Wall.Provider value={value}>{children}</Wall.Provider>;
}
