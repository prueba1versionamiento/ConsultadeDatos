import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-catalogo-detalle',
  templateUrl: '_catalogoDetalle.html',
  standalone: true,
  imports: [SharedModule]
})
export class CatalogoDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCatalogoDetalle', 'CATALOGODETALLE', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //    if (this.mfiltros.pk_ccatalogo === undefined || this.mfiltros.pk_ccatalogo === null) {
    //      this.mostrarMensajeError('SELECCIONE UN CATÁLOGO PADRE');
    //      return;
    //    }
    super.crearNuevo();
    this.registro.pk.ccatalogo = this.mfiltros.pk_ccatalogo;
    this.registro.optlock = 0;
    this.registro.activo = true;
  }

  actualizar() {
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.mfiltros.pk_ccatalogo === undefined) {
      this.mostrarMensajeError('CATÁLOGO REQUERIDO');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  public consultarCatalogoDetalle(pLista: any, ccatalogo: number, agregaRegistroVacio: boolean): any {
    while (pLista.length > 0) {
      pLista.pop();
    }
    if (this.estaVacio(ccatalogo)) {
      return;
    }

    this.mfiltros.pk_ccatalogo = ccatalogo;
    this.crearDtoConsulta();
    const rq = this.getRequestConsulta('C');
    return this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        if (resp.cod === 'OK') {
          if (agregaRegistroVacio) {
            pLista.push({ label: '...', value: '-1' });
          }
          const lista = resp[this.alias];
          for (const i in lista) {
            if (lista.hasOwnProperty(i)) {
              const reg = lista[i];
              pLista.push({ label: reg.nombre, value: reg.pk.cdetalle });
            }
          }
        } else {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        }
      }, error => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
      }
    );
  }

}
