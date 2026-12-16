import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { LoteResultadoCabeceraComponent } from '../submodulos/loteresultadocabecera/componentes/_loteResultadoCabecera.component';
import { LoteResultadoPrevioComponent } from '../submodulos/loteresultadoprevio/componentes/_loteResultadoPrevio.component';
import { LoteResultadoIndividualComponent } from '../submodulos/loteresultadoindividual/componentes/_loteResultadoIndividual.component';
import { LoteResultadoFinComponent } from '../submodulos/loteresultadofin/componentes/_loteResultadoFin.component';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-consulta-ejecucion',
  templateUrl: 'consultaEjecucion.html',
  standalone: true,
  imports: [SharedModule, LoteResultadoCabeceraComponent, LoteResultadoPrevioComponent,
    LoteResultadoIndividualComponent, LoteResultadoFinComponent],
})
export class ConsultaEjecucionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LoteResultadoCabeceraComponent, { static: false })
  loteResultadoCabeceraComponent: LoteResultadoCabeceraComponent;

  @ViewChild(LoteResultadoPrevioComponent, { static: false })
  loteResultadoPrevioComponent: LoteResultadoPrevioComponent;

  @ViewChild(LoteResultadoIndividualComponent, { static: false })
  loteResultadoIndividualComponent: LoteResultadoIndividualComponent;

  @ViewChild(LoteResultadoFinComponent, { static: false })
  loteResultadoFinComponent: LoteResultadoFinComponent;

  public llote: SelectItem[] = [{ label: '...', value: null }];
  filtroLote: any;
  fproceso: any;

  numeroejecucion = 0;
  index = 0;

  //Fechas para controlar el rango de fechas del calendario
  fechaMaxima: Date | null = null;
  defaultDate: Date = new Date();

  constructor(router: Router, appService: AppService, private readonly consultaGenericaService: ConsultaGenericaService, private readonly configService: ConfigService) {// ya estan definidos los alias
    super(router, appService, 'ABSTRACT', 'DEFINICIONLOTES', false, false); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.consultarFechaOffline('TLOTERESULTADO');
  }

  crearNuevo() {// primero crea un registro
    // No existe para el padre
  }

  actualizar() { // Cuando doy confirmar se ejecuta
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }
  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
    const conLoteResultadoCabecera = this.loteResultadoCabeceraComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.loteResultadoCabeceraComponent.alias, conLoteResultadoCabecera);

    const conLoteResultadoPrevio = this.loteResultadoPrevioComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.loteResultadoPrevioComponent.alias, conLoteResultadoPrevio);

    const conLoteResultadoIndividual = this.loteResultadoIndividualComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.loteResultadoIndividualComponent.alias, conLoteResultadoIndividual);

    const conLoteResultadoFin = this.loteResultadoFinComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.loteResultadoFinComponent.alias, conLoteResultadoFin);

  }

  private fijarFiltrosConsulta() {
    if (!this.estaVacio(this.fproceso)) {
      const fechaProceso = this.fechaToInteger(this.fproceso);
      this.loteResultadoCabeceraComponent.mfiltros.pk_fproceso = fechaProceso;
      this.loteResultadoPrevioComponent.mfiltros.pk_fproceso = fechaProceso;
      this.loteResultadoIndividualComponent.mfiltros.pk_fproceso = fechaProceso;
      this.loteResultadoFinComponent.mfiltros.pk_fproceso = fechaProceso;
    }
    this.loteResultadoCabeceraComponent.mfiltros.pk_clote = this.filtroLote;
    this.loteResultadoPrevioComponent.mfiltros.pk_clote = this.filtroLote;
    this.loteResultadoIndividualComponent.mfiltros.pk_clote = this.filtroLote;
    this.loteResultadoFinComponent.mfiltros.pk_clote = this.filtroLote;
  }

  validaFiltrosConsulta(): boolean {

    //Validacion de si existe una fechaOflline, para indicar un mensaje de que noi puede consultar movimientos anteriores a la fecha offline
    if (!this.estaVacio(this.fechaMaxima)) {
      if (this.fproceso === undefined) {
        super.mostrarMensajeError('FECHA PROCESO DE CONSULTA DE EJECUCION REQUERIDA');
        return false;
      }

      if (this.fproceso < this.fechaMaxima) {
        super.mostrarMensajeInfo('NO PUEDE CONSULTAR REGISTROS ANTERIORES A LA FECHA DE CORTE  ' + this.fechaToString(this.fechaMaxima) + ', POR FAVOR SELECCIONE LA TRANSACCION CONSULTA EJECUCION OFFLINE');
        return false;
      }
    }

    return this.loteResultadoCabeceraComponent.validaFiltrosConsulta() && this.loteResultadoPrevioComponent.validaFiltrosRequeridos()
      && this.loteResultadoIndividualComponent.validaFiltrosRequeridos() && this.loteResultadoFinComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.loteResultadoCabeceraComponent.postQuery(resp);
    this.loteResultadoPrevioComponent.postQuery(resp);
    this.loteResultadoIndividualComponent.postQuery(resp);
    this.loteResultadoFinComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    let consultaLote: Consulta;
    if (this.mod == 14) {
      consultaLote = super.crearConsulta('TloteCodigo', 'Y', 't.nombre', {}, { pk: 'in(select lm.pk.clote from TloteModulo lm where lm.activo = 1 and lm.pk.cmodulo = 14 ) ' });
    } else {
      consultaLote = super.crearConsulta('TloteCodigo', 'Y', 't.nombre', {}, { pk: 'in(select lm.pk.clote from TloteModulo lm where lm.activo = 1 ) ' });
    }

    consultaLote.cantidad = 50;
    this.addConsultaCatalogos('LOTE', consultaLote, this.llote, this.llenarLote, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }
  public llenarLote(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.filtroLote = pLista[0].value;
  }
  fijarNumeroEjecucion(event: any) {
    this.numeroejecucion = event.numeroejecucion;

    this.loteResultadoPrevioComponent.mfiltros.pk_numeroejecucion = this.numeroejecucion;
    this.loteResultadoPrevioComponent.consultar();

    this.loteResultadoIndividualComponent.mfiltros.numeroejecucion = this.numeroejecucion;
    this.loteResultadoIndividualComponent.consultar();

    this.loteResultadoFinComponent.mfiltros.pk_numeroejecucion = this.numeroejecucion;
    this.loteResultadoFinComponent.consultar();

    this.index = 1;
  }

  handleChange(e) {
    this.index = e.index;
  }

  consultarFechaOffline(codigoconsulta: string) {
    this.consultaGenericaService.ejecutaConsulta(this.componentehijo, this.configService.getUrl('zima_offline_api') + `/migracion/obtener/tabla/${codigoconsulta}`, null, false);
  }

  public postQueryGenerico(resp: any) {
    if (resp?.FOFFLINE) {
      this.inicializaFechas(resp.FOFFLINE);
    }
  }

  inicializaFechas(foffline: number) {
    const nMeses = 1;
    this.fechaMaxima = this.integerToDate(foffline);

    this.defaultDate = new Date(this.fechaMaxima);
    this.defaultDate.setMonth(this.defaultDate.getMonth() - nMeses);
  }
}
