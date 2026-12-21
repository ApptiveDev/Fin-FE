import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

// 현재 주소와 이동할 때 넘긴 state를 화면에 그려서, 테스트가 "어디로 갔는지"를 확인할 수 있게 한다.
export function LocationProbe({ label = "" }) {
  const location = useLocation();
  return (
    <div data-testid={`probe${label}`}>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="state">{JSON.stringify(location.state ?? null)}</span>
    </div>
  );
}

// routes: { "/경로": <요소> }. 정의하지 않은 주소는 그냥 주소만 보여준다.
export function renderWithRoutes(render, { initialPath, routes }) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        {Object.entries(routes).map(([path, element]) => (
          <Route key={path} path={path} element={element} />
        ))}
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}
