import React from 'react'

interface SparkLineProps {
  currentColor: string;
  id: string;
  type: 'Line' | 'Column' | 'WinLoss';
  height: string;
  width: string;
  data: any[];
  color: string;
}
import {SparklineComponent, Inject, SparklineTooltip} from '@syncfusion/ej2-react-charts'
const SparkLine = ({id, height, width, data, color, type,currentColor}: SparkLineProps) => {
  return (
   <SparklineComponent
     id={id}
     height={height}
     width={width}
     lineWidth={1}
     valueType="Numeric"
     fill={color}
      border={{ color: currentColor, width: 2 }}
      dataSource={data} 
      xName="x"
      yName="y"
      type={type}
      
   >
    <Inject services={[SparklineTooltip]}/>
   </SparklineComponent>
  )
}

export default SparkLine