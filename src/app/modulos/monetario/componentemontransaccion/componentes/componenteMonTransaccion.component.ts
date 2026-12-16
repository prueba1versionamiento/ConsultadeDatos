import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovComponentesNegocioComponent } from '../../../generales/lov/componentesnegocio/componentes/lov.componentesNegocio.component';

import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-saldo-transaccion',
  templateUrl: 'componenteMonTransaccion.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent],
})
export class ComponenteMonTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovComponentesNegocioComponent, { static: false })
  private lovCompNegocio: LovComponentesNegocioComponent;

  pk_cmodulo: string;
  pk_ctransaccion: string;

  ncomponente: string;
  ncomponenteSelectNew: string;

  ntransaccion: string;
  nTransaccionSelectNew: string;

  ccomponente: any;

  bselectNewComponent = false;
  bselectNewTransaccion = false;

  bFiltroComponente = false;
  bFiltroTransaccion = false;

  bDialogoComponente = false;
  bDialogoTransaccion = false;

  lstInicioFinal: SelectItem[] = [{ label: '...', value: null }];
  lstModulo: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonComponenteTransaccion', 'MONCOMPTRANSACCION', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarTipoIdentificacion();
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    this.bselectNewComponent = true;
    this.bselectNewTransaccion = true;
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.activo = true;
    this.registro.evento = 'I';

    if (this.bDialogoComponente) { // Cuando selecciona en el DIALOGO el componente
      this.registro.ccomponente = this.ccomponente;
      this.registro.mdatos.ncomponente = this.ncomponenteSelectNew;
    } else { // Cuando selecciona en los FILTROS el componente
      if (this.bFiltroComponente) {
        this.registro.ccomponente = this.mfiltros.ccomponente;
        this.registro.mdatos.ncomponente = this.ncomponente;
        this.ncomponenteSelectNew = this.ncomponente;
      }
    }

    if (this.bDialogoTransaccion) { // Cuando selecciona en el COMPONENTE la transaccion
      this.registro.pk.cmodulo = this.pk_cmodulo;
      this.registro.pk.ctransaccion = this.pk_ctransaccion;
      this.registro.mdatos.nmodulo = this.buscarInModulo(this.pk_cmodulo);
      this.registro.mdatos.ntransaccion = this.nTransaccionSelectNew;
    } else {// Cuando selecciona en los FILTROS la transaccion
      if (this.bFiltroTransaccion) {
        this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
        this.registro.pk.ctransaccion = this.mfiltros.pk_ctransaccion;
        this.nTransaccionSelectNew = this.ntransaccion;
        this.registro.mdatos.nmodulo = this.buscarInModulo(this.mfiltros.pk_cmodulo);
        this.registro.mdatos.ntransaccion = this.ntransaccion;
      }
    }
  }

  actualizar() {
    this.bselectNewComponent = false;
    this.bselectNewTransaccion = false;

    this.registro.mdatos.ntransaccion = this.nTransaccionSelectNew;
    if (this.bDialogoTransaccion) {
      this.registro.mdatos.nmodulo = this.buscarInModulo(this.pk_cmodulo);
    } else {
      this.registro.mdatos.nmodulo = this.buscarInModulo(this.mfiltros.pk_cmodulo);
    }
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    this.bselectNewComponent = false;
    this.bselectNewTransaccion = false;
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.bselectNewComponent = true;
    this.bselectNewTransaccion = true;
    this.ncomponenteSelectNew = registro.mdatos.ncomponente;

    this.registro.pk.cmodulo = registro.pk.cmodulo;
    this.registro.pk.ctransaccion = registro.pk.ctransaccion;
    this.nTransaccionSelectNew = registro.mdatos.ntransaccion;
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion');
    consulta.addSubquery('TgenComponente', 'nombre', 'ncomponente', 'i.pk = t.ccomponente');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.pk.cmodulo');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }
  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      // console.log('fijarLovTransaccionesSelec');
      // console.log(reg);
      if (this.bselectNewTransaccion) {
        this.bDialogoTransaccion = true;
        this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
        this.registro.pk.ctransaccion = reg.registro.pk.ctransaccion;
        this.pk_cmodulo = reg.registro.pk.cmodulo;
        this.pk_ctransaccion = reg.registro.pk.ctransaccion;
        this.nTransaccionSelectNew = reg.registro.nombre;
        this.registro.mdatos.ntransaccion = reg.registro.nombre;
        this.registro.mdatos.nmodulo = this.buscarInModulo(reg.registro.pk.cmodulo);
      } else {
        this.bFiltroTransaccion = true;
        this.registro.mdatos.nmodulo = reg.registro.mdatos.nmodulo;
        this.registro.mdatos.ntransaccion = reg.registro.nombre;
        this.ntransaccion = reg.registro.nombre;
        this.mfiltros.pk_cmodulo = reg.registro.pk.cmodulo;
        this.mfiltros.pk_ctransaccion = reg.registro.pk.ctransaccion;
        this.consultar();
      }
    }
  }

  /**Muestra lov de componentes de negocio */
  mostrarLovCompNegocio(): void {
    this.lovCompNegocio.showDialog();
  }

  /**Retorno de lov de componentes de negocio */
  fijarLovCompNegocioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      console.log('fijarLovCompNegocioSelec');
      console.log(reg);
      if (this.bselectNewComponent) {
        this.bDialogoComponente = true;
        this.registro.ccomponente = reg.registro.pk;
        this.ccomponente = reg.registro.pk;
        this.ncomponenteSelectNew = reg.registro.nombre;
      } else {
        this.bFiltroComponente = true;
        this.mfiltros.ccomponente = reg.registro.pk;
        this.ncomponente = reg.registro.nombre;
      }
      this.registro.mdatos.ncomponente = reg.registro.nombre;
    }
  }
  llenarTipoIdentificacion() {
    this.lstInicioFinal = [];
    this.lstInicioFinal.push({ label: 'Inicio', value: 'I' });
    this.lstInicioFinal.push({ label: 'Final', value: 'F' });
  }
  OnHide(event: any) {
    this.bselectNewComponent = false;
    this.bselectNewTransaccion = false;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos(); // 'activo': 1
    const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultaModulo.cantidad = 100;
    this.addConsultaCatalogos('MODULO', consultaModulo, this.lstModulo, this.llenarModulo, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  llenarModulo(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    // componentehijo.mfiltros.pk_cmodulo = pLista[0].value;
    // componentehijo.consultar();
  }
  buscarInModulo(value: any): any {
    // console.log('buscarInModulo');
    // console.log(value);
    return this.lstModulo.find(item => item.value === value).label;
  }
}
