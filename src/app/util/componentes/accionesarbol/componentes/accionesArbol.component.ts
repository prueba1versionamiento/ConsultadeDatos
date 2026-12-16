import { Component, Input, OnInit } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmationService } from 'primeng/api';
import { TreeNode } from 'primeng/api';

@Component({
  selector: 'app-acciones-arbol',
  templateUrl: './accionesArbol.component.html',
  standalone: true,
  imports: [SharedModule]
})
export class AccionesArbolComponent implements OnInit {
  @Input()
  componente: BaseComponent;

  @Input()
  nodo: any;

  @Input()
  mostrarEditar = true;

  @Input()
  mostrarEliminar = true;

  @Input()
  mostrarCrear = true;

  esRoot = false;

  constructor(private confirmationService: ConfirmationService) {
  }

  ngOnInit() {
    if (this.nodo?.node?.data?.nombre == 'ROOT' || this.nodo?.node?.data?.esRoot) {
      this.esRoot = true;
    }
  }

  crearNuevoRegistro() {
    setTimeout(() => {
      this.componente['nodoSeleccionado'] = this.nodo.node;
      this.componente.crearNuevo();
    }, 200);
  }

  selectRegistro() {
    setTimeout(() => {
      this.componente.selectRegistro(this.nodo.node);
    }, 200);
  }

  eliminarRegistro() {
    this.confirmationService.confirm({
      message: 'Está seguro que desea eliminar?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.componente.selectRegistro(this.nodo.node);
        this.componente.eliminar();
      }
    });
  }

}
