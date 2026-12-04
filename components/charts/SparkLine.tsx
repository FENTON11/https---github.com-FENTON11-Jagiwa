import React from 'react'

interface SparkLineProps {
  currentColor: string;
  id: string;
  type: string;
  height: string;
  width: string;
  data: any[];
  color: string;
}
import {SparklineComponent, Inject, SparklineTooltip} from '@syncfusion/ej2-react-charts'
const SparkLine = (props: SparkLineProps) => {
  return (
    <div>SparkLine</div>
  )
}

export default SparkLine