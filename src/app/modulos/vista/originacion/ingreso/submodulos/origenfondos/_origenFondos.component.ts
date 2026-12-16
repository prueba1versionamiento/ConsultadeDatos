import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SolicitudDatosComponent } from '../solicituddatos/componentes/_solicitudDatos.component';
import { SelectItem } from 'primeng/api';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
  selector: 'app-origen-fondos-vista',
  templateUrl: '_origenFondos.html',
  standalone: true,
  imports: [SharedModule]
})
export class OrigenFondosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  datos: SolicitudDatosComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lorigenfondos: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitudOrigenFondos', 'TVISSOLICITUDORIGENFONDOS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    if (this.esImpresionDocs()) {
      this.editable = false
    }
  }

  crearNuevo() {
    super.crearNuevo();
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
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.verificarLista();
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


  public validarFormOrigenFondos(): string {
    let existeOrigenFondos = this.lorigenfondos.find(src => src.selected && !this.estaVacio(src.value));

    if (!existeOrigenFondos) {
      return "DEBE SELECCIONAR AL MENOS UN TIPO DE ORIGEN DE FONDOS.";
    }

    if (!(this.datos.registro.ahorro || this.datos.registro.inversiones || this.datos.registro.credito || this.datos.registro.otrosservicios)) {
      return "DEBE SELECCIONAR AL MENOS UN PROPÓSITO / RELACIÓN.";
    }

    return null;
  }


  public agregarDatos() {
    this.lregistros = [];
    this.crearRegistroNuevo(this.lorigenfondos);
  }

  private crearRegistroNuevo(lcatalogo: any[]) {
    lcatalogo.forEach(src => {
      if (src.selected && !this.estaVacio(src.value)) {
        this.crearNuevo();
        this.registro.pk.corigenfondos = src.value;
        this.registro.pk.csolicitud = this.mcampos.csolicitud
        this.actualizar();
      }
    });
  }


  public creasListaOrigenFondos(lcatalogo: any[]) {
    this.lorigenfondos = this.llenarListaRegistros(lcatalogo);
  }


  private llenarListaRegistros(lcatalogo: any[]): any[] {
    const listaRegistros = [];
    lcatalogo.forEach((item: any) => {
      listaRegistros.push({ label: item.nombre, value: item.pk, selected: false });
    });

    return listaRegistros;
  }


  selectTipoTran(selected: boolean, value: any) {
    this.evaluarLista(selected, value, this.lorigenfondos);
  }


  private evaluarLista(selected: boolean, value: any, lorigenfondos: any[]) {
    if (this.estaVacio(value)) {
      lorigenfondos.forEach(src => {
        src.selected = selected;
      });
      return;
    }

    const seleccionarTodo = lorigenfondos.find(
      src => this.estaVacio(src.value)
    );

    const todosMarcados = lorigenfondos
      .filter(src => !this.estaVacio(src.value))
      .every(src => src.selected);

    seleccionarTodo.selected = todosMarcados;
  }

  esImpresionDocs(): boolean {
    return this.mod === 5 && this.tran === 402;
  }

  verificarLista() {
    if (this.estaVacio(this.lregistros)) {
      return;
    }

    this.lorigenfondos.forEach(check => {
      const registro = this.lregistros.find(r => r.pk.corigenfondos === check.value);

      if (registro) {
        check.selected = true;
      }
    });
  }
}
