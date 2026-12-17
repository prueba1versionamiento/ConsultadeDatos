import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-trabajo',
  template: `<app-lov-act-economica #lovActividadEconomica (eventoCliente)="fijarLovActividadPersonaSelec($event)"></app-lov-act-economica>`,
  standalone: true,
  imports: [SharedModule, LovActividadEconomicaComponent]
})
export class PersonaTrabajoComponent extends BaseComponent implements OnInit, AfterViewInit {


  @ViewChild('lovActividadEconomica', { static: false })
  public lovActEconomica: LovActividadEconomicaComponent;

  public lcargo: SelectItem[] = [{ label: '...', value: null }];

  public ltipocontrato: SelectItem[] = [{ label: '...', value: null }];

  public ltipotrabajo: SelectItem[] = [{ label: '...', value: null }];

  public ltiposectortrabajo: SelectItem[] = [{ label: '...', value: null }];

  public ltipoocupacion: SelectItem[] = [{ label: '...', value: null }];

  public ftrabajosalidmin = null;

  esRequerido = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperTrabajo', 'TRABAJO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.trabajoccatalogo = 11;
    this.registro.tipocontartoccatalogo = 12;
    this.registro.tipotrabajoccatalogo = 61;
    this.registro.tiposectorccatalogo = 62;
    this.registro.tipoocupacionccatalogo = 63;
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
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncargo', 'i.pk.ccatalogo=t.trabajoccatalogo and i.pk.cdetalle=t.trabajocdetalle');
    consulta.addSubquery('TgenActEconomica', 'nombre', 'nactividadempresa', 'i.pk = t.cactividadempresa');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  verificaFechas() {
    if (!this.estaVacio(this.registro.fingresotrabjo && !this.estaVacio(this.registro.fsalidatrabajo))) {
      if (this.registro.fingresotrabjo >= this.registro.fsalidatrabajo) {
        this.registro.fsalidatrabajo = null;
      }
    }
    this.ftrabajosalidmin = this.agregarDias(this.registro.fingresotrabjo, 1);
  }

  noTieneRegistrosDeTrabajo() {
    if (this.lregistros.length == 0) {
      this.mostrarMensajeError("DEBE INGRESAR AL MENOS UN REGISTRO DE TRABAJO");
      return true;
    }
    return false;
  }

  //Se agrega metodo que si el cliente selecciona el cargo de N/A, se hace que los demas campos no sean obligatorios
  public cargoSeleccionado(event: any) {
    const selectedValue = event.value; // Obtiene el valor seleccionado (value)
    const selectedLabel = this.lcargo.find(item => item.value === selectedValue)?.label;

    this.registro.mdatos['ncargo'] = selectedLabel;

    if (this.registro.trabajocdetalle == 0) {
      this.esRequerido = false;
    } else {
      this.esRequerido = true;
    }
  }

  /**Muestra lov de actividad nivel seis */
  public mostrarLovActividad() {
    this.limpiarMensajes();
    this.lovActEconomica.consultar();
    this.lovActEconomica.showDialog();
  }


  /**Retorno de lov de actividad persona. */
  public fijarLovActividadPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cactividadempresa = reg.registro.pk;
      this.registro.mdatos.nactividadempresa = reg.registro.nombre;
    }
  }

}
