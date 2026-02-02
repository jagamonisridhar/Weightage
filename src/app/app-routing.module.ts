import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WeightageComponent } from './components/weightage/weightage.component';

const routes: Routes = [
  { path: '', redirectTo: '/weightage', pathMatch: 'full' },
  { path: 'weightage', component: WeightageComponent },
  { path: '**', redirectTo: '/weightage' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
