import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovDefinicionEstructurasComponent } from '../../lov/lovdefinicionestructuras/componentes/lov.definicionEstructuras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-cargar-archivo',
  templateUrl: 'cargarArchivo.html',
  standalone: true,
  imports: [SharedModule, LovDefinicionEstructurasComponent, FileUploadModule]
})
export class CargarArchivoComponent extends BaseComponent implements OnInit, AfterViewInit {
  mdatos: any;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];

  nFrecuencia: string;
  cFrecuencia: number;

  @ViewChild(LovDefinicionEstructurasComponent, { static: false })
  private lovDefEstructuras: LovDefinicionEstructurasComponent;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'ARCHIVOESTRUCTURA', false, false); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
  }

  actualizar() { // Cuando doy confirmar se ejecuta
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccampo', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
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
    super.grabar({ multiplecommit: false });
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
    this.ejecutarConsultaCatalogos();
  }

  public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_centidad = pLista[0].value;
  }

  public llenarFrecuencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.nFrecuencia = pLista[0].label;
    componentehijo.cFrecuencia = pLista[0].value;
  }
  /**Muestra lov de Definicion de Estructuras */
  mostrarLovDefEstructuras(): void {
    this.lovDefEstructuras.showDialog();
  }
  /**Retorno de lov de usuarios. */
  fijarLovDefEstructurasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_centidad = reg.registro.pk.centidad;
      this.mfiltros.pk_cestructura = reg.registro.pk.cestructura;
      this.mfiltros.pk_ccampos = reg.registro.pk.ccampos;
      this.mcampos.nombre = reg.registro.nombre;
      // this.consultar();
    }
  }
  onSelectArchivoRegla(event) {

    const file = event.files[0];

    this.rqMantenimiento.mdatos.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoRegla);
    fReader.readAsArrayBuffer(file);
    // fReader.readAsText(file);
    // fReader.readAsBinaryString(file);

  }
  actualizaArchivoRegla = (event) => {
    // this.registro.mdatos.archivobytes = event.srcElement.result.split('base64,')[1];
    // this.rqMantenimiento.mdatos.archivobytes = event.srcElement.result;
    console.log(event.srcElement.result);
    // this.rqMantenimiento.mdatos.archivobytes = event.srcElement.result;

    const binary = [];
    const bytes = new Uint8Array(event.srcElement.result);
    const length = bytes.byteLength;
    for (let i = 0; i < length; i++) {
      binary[i] = bytes[i];
    }
    console.log(binary);
    this.rqMantenimiento.mdatos.archivobytes = binary;
  }
}

