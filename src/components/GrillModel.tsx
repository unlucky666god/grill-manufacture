'use client';

import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, Text, Html } from '@react-three/drei';
import * as THREE from 'three';

// Компонент самой 3D-модели
function GrillScene({
  exploded,
  engravingText,
  steelThickness,
}: {
  exploded: boolean;
  engravingText: string;
  steelThickness: number;
}) {
  const { scene } = useGLTF('/models/grill.glb');
  const groupRef = useRef<THREE.Group>(null);

  // Анимация "взрыв-схемы" (разборки по деталям)
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    let index = 0;
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        // Сохраняем исходную позицию при первом проходе
        if (!child.userData.origPos) {
          child.userData.origPos = child.position.clone();
        }
        const orig = child.userData.origPos as THREE.Vector3;
        // Сдвигаем каждую деталь в свою сторону при включении режима разбора
        const offset = exploded ? ((index % 3) - 1) * 0.25 : 0;
        const offsetY = exploded ? (index % 4) * 0.15 : 0;

        child.position.x = THREE.MathUtils.lerp(child.position.x, orig.x + offset, delta * 5);
        child.position.y = THREE.MathUtils.lerp(child.position.y, orig.y + offsetY, delta * 5);
        index++;
      }
    });
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />

      {/* Именная лазерная резка / гравировка на передней панели (координаты подправим под твою модель) */}
      {engravingText && (
        <Text
          position={[0, 0.45, 0.36]}
          fontSize={0.06}
          color={steelThickness >= 4 ? '#f97316' : '#e5e7eb'}
          anchorX="center"
          anchorY="middle"
        >
          {engravingText.toUpperCase()}
        </Text>
      )}
    </group>
  );
}

export default function GrillConfigurator() {
  const [steelThickness, setSteelThickness] = useState<number>(3);
  const [hasSideTables, setHasSideTables] = useState<boolean>(true);
  const [engraving, setEngraving] = useState<string>('СЕМЬЯ ИВАНОВЫХ');
  const [exploded, setExploded] = useState<boolean>(false);

  // Расчёт стоимости в реальном времени
  const basePrice = 24000;
  const thicknessPrice = steelThickness === 3 ? 0 : steelThickness === 4 ? 4500 : 8500;
  const tablesPrice = hasSideTables ? 3500 : 0;
  const engravingPrice = engraving.trim().length > 0 ? 2000 : 0;
  const totalPrice = basePrice + thicknessPrice + tablesPrice + engravingPrice;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-neutral-950 text-white font-sans">
      {/* Левая часть: 3D-сцена */}
      <div className="relative flex-1 h-[55vh] lg:h-full">
        <Canvas shadows camera={{ position: [2.5, 1.8, 2.5], fov: 45 }}>
          <Suspense
            fallback={
              <Html center>
                <div className="text-sm text-neutral-400 whitespace-nowrap">Загрузка 3D-модели...</div>
              </Html>
            }
          >
            <Stage environment="city" intensity={0.6} adjustCamera={1.2}>
              <GrillScene
                exploded={exploded}
                engravingText={engraving}
                steelThickness={steelThickness}
              />
            </Stage>
          </Suspense>
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2} />
        </Canvas>

        {/* Кнопка разбора конструкции поверх 3D */}
        <button
          onClick={() => setExploded(!exploded)}
          className="absolute bottom-5 left-5 px-4 py-2.5 rounded-xl bg-neutral-900/90 border border-neutral-700 hover:border-orange-500 text-sm font-medium transition cursor-pointer"
        >
          {exploded ? 'Собрать конструкцию' : 'Разобрать по деталям (ЧПУ)'}
        </button>
      </div>

      {/* Правая часть: Панель конфигуратора */}
      <div className="w-full lg:w-[420px] bg-neutral-900 border-t lg:border-t-0 lg:border-l border-neutral-800 p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-6">
          <div>
            <span className="text-xs uppercase tracking-wider text-orange-500 font-semibold">
              Онлайн-конфигуратор производства
            </span>
            <h1 className="text-2xl font-bold mt-1">Гриль-смокер «Профи ЧПУ»</h1>
            <p className="text-sm text-neutral-400 mt-1">
              Лазерный раскрой, порошковая термостойкая покраска до 800°C
            </p>
          </div>

          {/* Выбор толщины стали */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Толщина стали жаровни
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { mm: 3, label: '3 мм', extra: 'База' },
                { mm: 4, label: '4 мм', extra: '+4 500 ₽' },
                { mm: 5, label: '5 мм', extra: '+8 500 ₽' },
              ].map((item) => (
                <button
                  key={item.mm}
                  onClick={() => setSteelThickness(item.mm)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    steelThickness === item.mm
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-neutral-800 bg-neutral-950/50 hover:border-neutral-700'
                  }`}
                >
                  <div className="font-bold text-sm">{item.label}</div>
                  <div className="text-xs text-neutral-400 mt-0.5">{item.extra}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Опция боковых столиков */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-950/50 border border-neutral-800">
            <div>
              <div className="text-sm font-medium">Боковые съёмные столики</div>
              <div className="text-xs text-neutral-400">+3 500 ₽ к стоимости</div>
            </div>
            <input
              type="checkbox"
              checked={hasSideTables}
              onChange={(e) => setHasSideTables(e.target.checked)}
              className="w-5 h-5 accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Именная резка на ЧПУ */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1.5">
              Лазерная резка текста / фамилии (+2 000 ₽)
            </label>
            <input
              type="text"
              maxLength={20}
              value={engraving}
              onChange={(e) => setEngraving(e.target.value)}
              placeholder="Введите текст для ЧПУ..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-orange-500 outline-none text-sm"
            />
          </div>
        </div>

        {/* Итоговый блок и заявка */}
        <div className="pt-6 mt-6 border-t border-neutral-800">
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-sm text-neutral-400">Итоговая стоимость:</span>
            <span className="text-2xl font-bold text-white">
              {totalPrice.toLocaleString('ru-RU')} ₽
            </span>
          </div>
          <button
            onClick={() =>
              alert(
                `Спецификация сформирована для ЧПУ:\n- Сталь: ${steelThickness} мм\n- Столики: ${
                  hasSideTables ? 'Да' : 'Нет'
                }\n- Резка текста: "${engraving || 'Без текста'}"\n- Итого: ${totalPrice} ₽`
              )
            }
            className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 font-semibold text-sm transition cursor-pointer"
          >
            Отправить в цех на расчёт
          </button>
        </div>
      </div>
    </div>
  );
}
