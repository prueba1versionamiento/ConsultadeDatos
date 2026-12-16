import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SolicitudDatosComponent } from '../solicituddatos/componentes/_solicitudDatos.component';


@Component({
  selector: 'app-perfil-transaccional-vista',
  templateUrl: '_perfilTransaccional.html',
  standalone: true,
  imports: [SharedModule]
})
export class PerfilTransaccionalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  datos: SolicitudDatosComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipotran: any[] = [];

  public lcanaltran: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolPerfilTransaccional', 'PERFILSOLTRANSACCIONAL', false, true);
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


  public validarFormPerfilTransaccional(): string {
    let existeCanaltran = this.lcanaltran.find(src => src.selected && !this.estaVacio(src.value));

    if (!existeCanaltran) {
      return "DEBE SELECCIONAR AL MENOS UN CANAL TRANSACCIONAL.";
    }

    let existeTipotran = this.ltipotran.find(src => src.selected && !this.estaVacio(src.value));

    if (!existeTipotran) {
      return "DEBE SELECCIONAR AL MENOS UN TIPO DE TRANSACCIÓN.";
    }

    if (this.estaVacio(this.datos.registro.montomaximo)) {
      return "DEBE INGRESAR EL MONTO MÁXIMO A TRANSACCIONAR.";
    }

    return null;
  }


  public agregarDatos() {
    this.lregistros = [];
    this.crearRegistroNuevo(this.ltipotran, 'ctipotransaccion');
    this.crearRegistroNuevo(this.lcanaltran, 'ccanaltransaccional');
  }

  private crearRegistroNuevo(lcatalogo: any[], campo: any) {
    lcatalogo.forEach(src => {
      if (src.selected && !this.estaVacio(src.value)) {
        this.crearNuevo();
        this.registro[campo] = src.value;
        this.registro.pk.csolicitud = this.mcampos.csolicitud
        this.actualizar();
      }
    });
  }


  public creasListaTipoTran(lcatalogo: any[]) {
    this.ltipotran = this.llenarListaRegistros(lcatalogo);
  }

  public creasListaCanalTran(lcatalogo: any[]) {
    this.lcanaltran = this.llenarListaRegistros(lcatalogo);
  }


  private llenarListaRegistros(lcatalogo: any[]): any[] {
    const listaRegistros = [];
    if (!this.esImpresionDocs()) {
      listaRegistros.push({ label: 'SELECCIONAR TODO', value: null, selected: false });
    }
    lcatalogo.forEach((item: any) => {
      listaRegistros.push({ label: item.nombre, value: item.pk, selected: false });
    });

    return listaRegistros;
  }


  selectTipoTran(selected: boolean, value: any) {
    this.evaluarLista(selected, value, this.ltipotran);
  }

  selectCanalTran(selected: boolean, value: any) {
    this.evaluarLista(selected, value, this.lcanaltran);
  }


  private evaluarLista(selected: boolean, value: any, ltipotran: any[]) {
    if (this.estaVacio(value)) {
      ltipotran.forEach(src => {
        src.selected = selected;
      });
      return;
    }

    const seleccionarTodo = ltipotran.find(
      src => this.estaVacio(src.value)
    );

    const todosMarcados = ltipotran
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

    this.ltipotran.forEach(check => {
      const registro = this.lregistros.find(r => r.ctipotransaccion === check.value);

      if (registro) {
        check.selected = true;
      }
    });

    this.lcanaltran.forEach(check => {
      const registro = this.lregistros.find(r => r.ccanaltransaccional === check.value);

      if (registro) {
        check.selected = true;
      }
    });
  }
}
