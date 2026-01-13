import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { ListComponentProducts } from '../../../../shared/components/products/pages/list/list.component';
@Component({
  selector: 'app-list',
  imports: [CommonModule, PageBreadcrumbComponent, ListComponentProducts],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.css']
})
export class ListComponent {

}
