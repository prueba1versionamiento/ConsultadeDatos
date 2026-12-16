import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-producto',
  templateUrl: '_producto.html',
  standalone: true,
  imports: [SharedModule]
})
export class VisProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];
  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];
  public ltipolibreta: SelectItem[] = [{ label: '...', value: null }];
  public ltipoproductototal = []; // Se llena con los productos del componente padre
  public lproducto: SelectItem[] = [{ label: '...', value: null }]; // Se llena con los productos del componente padre
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }]; // Se llena con los productos del componente padre

  public desabilita = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisProducto', 'PRODUCTO', true, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
  }

  actualizar() {
    if (this.registro.escuentaacumulacion === false) {
      this.registro.cuotasminimocuentaacumulacion = 0;
    }

    if (this.verificarCuentaMinima()) {
      super.mostrarMensajeError('EL NÚMERO DE CUOTA MÍNIMA DEBE SE MAYOR A 0');
      return;
    }

    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(cproducto: any, ctipoproducto: any) {
    this.mfiltros.pk_cmodulo = 5;
    this.mfiltros.pk_cproducto = cproducto;
    this.mfiltros.pk_ctipoproducto = ctipoproducto;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.filtrarTipoProducto(this.registro.cproductotasacastigoacum);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento(): Mantenimiento {
    if (this.verificarCuentaMinima()) {
      super.mostrarMensajeError('EL NÚMERO DE CUOTA MÍNIMA DEBE SE MAYOR A 0');
      return;
    }
    if (this.estaVacio(this.registro.pk.cproducto)) {
      this.registro.pk.cmodulo = 5;
      this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
      this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
    }
    const mantenimiento = super.getMantenimiento(1);
    return mantenimiento;
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  // Filtra tipos de productos asociados a un producto.
  public filtrarTipoProducto(cproducto: any) {
    const ltipoproductoaux = [];
    this.ltipoproducto = [];
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const registro: any = this.ltipoproductototal[i];
        if (registro.pk.cproducto === cproducto) {
          ltipoproductoaux.push(registro);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipoproducto, ltipoproductoaux, 'pk.ctipoproducto');
  }


  verificarCuentaMinima(): boolean {
    if (this.registro.escuentaacumulacion === true) {
      if (this.registro.cuotasminimocuentaacumulacion === null || this.registro.cuotasminimocuentaacumulacion <= 0) {
        return true;
      }
    }
    return false;
  }

}
