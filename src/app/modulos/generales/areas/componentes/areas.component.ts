import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-areas',
  templateUrl: 'areas.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class AreasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public validaEmpleado: boolean;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenArea', 'AREAS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.validaEmpleado = false;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
    this.registro.activo = true;
    this.registro.aprobadoth = true;
    this.registro.activoenprocesos = true;
    this.validaEmpleado = false;
  }

  actualizar() {
    if (this.validaEmpleado) {
      this.mostrarMensajeError("NO SE PUEDE DESACTIVAR ESTA AREA YA QUE EXISTEN EMPLEADOS ACTIVOS ASIGNADOS A ÉL");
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
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania = t.pk.ccompania and i.pk.cpersona = t.cpersona');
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

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.cpersona = reg.registro.cpersona;
    }
  }

  consultarFuncionariosCargosActivos(event): any {
    if (!event.checked) {
      if (!this.estaVacio(this.registro.pk.carea)) {
        this.rqConsulta.mdatos.cArea = this.registro.pk.carea;
        this.rqConsulta.mdatos.accion = 'CA'; //CARGO ACTIVO EMPLEADOS
        this.rqConsulta.CODIGOCONSULTA = 'CARGO-ACTIVO-FUNCIONARIO';
        this.appService.dtoServicios.ejecutarConsultaRest(this.rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
          .subscribe(
            resp => {
              this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
              if (resp.cod === 'OK') {
                this.validaEmpleado = this.estaVacio(resp.CargosActivo) ? false : resp.CargosActivo;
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
