import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { AddComponentProducts } from '../../../../shared/components/products/pages/add/add.component';
@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent, AddComponentProducts],
  templateUrl: './add.component.html'
})
export class AddComponent {

}
