// 헤더를 뺀 화면 높이를 꽉 채우고 내용을 가운데에 놓는다. 내용이 짧은 화면(로딩, 404)에서
// 푸터가 화면 중간까지 올라오지 않고 스크롤해야 보이도록 한다. 헤더 높이는 Header.jsx와 맞춘 값이다.
export default function FullScreenCenter({ children, className = 'bg-white' }) {
  return (
    <main
      className={`flex min-h-[calc(100vh-56px)] flex-col items-center justify-center px-6 sm:min-h-[calc(100vh-64px)] lg:min-h-[calc(100vh-72px)] ${className}`}
    >
      {children}
    </main>
  )
}
