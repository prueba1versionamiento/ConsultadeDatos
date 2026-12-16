import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cargos',
  templateUrl: 'cargos.html',
  standalone: true,
  imports: [SharedModule]
})
export class CargosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lareas: SelectItem[] = [{ label: '...', value: null }];

  public validaEmpleado: boolean;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCargo', 'CARGOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.validaEmpleado = false;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltrosigual.pk_carea)) {
      this.mostrarMensajeError('ÁREA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
    this.registro.pk.carea = this.mfiltrosigual.pk_carea;
    this.registro.activo = true;
    this.registro.aprobadoth = true;
    this.registro.activoenprocesos = true;
    this.validaEmpleado = false;
  }

  actualizar() {
    if (this.validaEmpleado) {
      this.mostrarMensajeError("NO SE PUEDE DESACTIVAR ESTE CARGO YA QUE EXISTEN EMPLEADOS ACTIVOS ASIGNADOS A ÉL");
      return;
    }
    if (!this.registro.esnuevo && this.estaVacio(this.registro.observacion.trim())) {
      this.mostrarMensajeError("CAMPO OBSERVACIÓN NO PUEDE ESTAR VACÍO");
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
  public ejecutarCons(event) {
    this.consultar();
    this.validaEmpleado = false;
  }
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.validaEmpleado = false;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltroArea: any = { 'activo': true };
    const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', null, null, mfiltroArea);
    consultaArea.cantidad = 100;
    this.addConsultaCatalogos('AREA', consultaArea, this.lareas, super.llenaListaCatalogo, 'pk.carea');

    this.ejecutarConsultaCatalogos();
  }

  consultarFuncionariosCargosActivos(event): any {
    if (!event.checked) {
      if (!this.estaVacio(this.registro.pk.carea) && !this.estaVacio(this.registro.pk.ccargo)) {
        this.rqConsulta.mdatos.cCargo = this.registro.pk.ccargo;
        this.rqConsulta.mdatos.cArea = this.registro.pk.carea;
        this.rqConsulta.mdatos.accion = 'EA'; //EMPLEADOS ACTIVOS
        this.rqConsulta.CODIGOCONSULTA = 'CARGO-ACTIVO-FUNCIONARIO';
        this.appService.dtoServicios.ejecutarConsultaRest(this.rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
          .subscribe(
            resp => {
              this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
              if (resp.cod === 'OK') {
                this.validaEmpleado = this.estaVacio(resp.EmpleadoActivo) ? false : resp.EmpleadoActivo;
                if (this.validaEmpleado) {
                  this.registro.activo = true;
                  this.mostrarMensajeError("NO SE PUEDE DESACTIVAR ESTA AREA YA QUE EXISTEN EMPLEADOS ACTIVOS ASIGNADOS A ÉL");
                  this.rqConsulta.CODIGOCONSULTA = null;
                }
                return;
              }
            },
            error => {
              this.appService.dtoServicios.manejoError(this.tabid, error);
            });
      }

    }
  }


}
