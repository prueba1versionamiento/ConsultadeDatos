import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-gen-pantallas',
  templateUrl: 'genPantallas.html',
  standalone: false
})
export class GenPantallasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lfiltrosorg = [];

  public lfiltros = [];

  public lcamposorg = [];

  public lcampos = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ANSTRACT', 'GENPNTALLAS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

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
    super.consultar();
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


  public consultaEntidad() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CAMPOSENTIDAD';
    rqConsulta.ntabla = this.mfiltros.ntabla;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          if (this.estaVacio(resp.LCAMPOS)) {
            this.mostrarMensajeError('CAMPOS NO ENCONTRADOS');
          }
          this.lfiltrosorg = this.clone(resp.LCAMPOS);
          this.lcamposorg = this.clone(resp.LCAMPOS);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }


}
